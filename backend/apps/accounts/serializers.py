"""Serializers for the accounts app."""

import csv
import io

from django.contrib.auth import get_user_model
from rest_framework import serializers

User = get_user_model()


class UserSerializer(serializers.ModelSerializer):
    """Read-only representation of a User."""

    school_name = serializers.CharField(source="school.name", read_only=True, default=None)

    class Meta:
        model = User
        fields = [
            "id",
            "email",
            "first_name",
            "last_name",
            "avatar",
            "role",
            "school",
            "school_name",
            "is_active",
            "date_joined",
        ]
        read_only_fields = fields


class UserMeSerializer(serializers.ModelSerializer):
    """Serializer for the /users/me/ endpoint (read + partial update)."""

    school_name = serializers.CharField(source="school.name", read_only=True, default=None)

    class Meta:
        model = User
        fields = [
            "id",
            "email",
            "first_name",
            "last_name",
            "avatar",
            "role",
            "school",
            "school_name",
            "is_active",
            "date_joined",
        ]
        read_only_fields = ["id", "email", "role", "school", "school_name", "is_active", "date_joined"]


class InviteUserSerializer(serializers.Serializer):
    """Serializer for inviting (creating) a new user.

    The invited user gets a random unusable password. A real system
    would send them an email with a password-reset link.
    """

    email = serializers.EmailField()
    first_name = serializers.CharField(max_length=150)
    last_name = serializers.CharField(max_length=150)
    role = serializers.ChoiceField(choices=User.Role.choices)

    def validate_email(self, value):
        if User.objects.filter(email=value).exists():
            raise serializers.ValidationError("A user with this email already exists.")
        return value

    def create(self, validated_data):
        school = self.context["request"].user.school
        user = User.objects.create_user(
            email=validated_data["email"],
            first_name=validated_data["first_name"],
            last_name=validated_data["last_name"],
            role=validated_data["role"],
            school=school,
        )
        user.set_unusable_password()
        user.save(update_fields=["password"])
        return user


class BulkImportSerializer(serializers.Serializer):
    """Accepts a CSV file to bulk-create users.

    Expected CSV columns: email, first_name, last_name, role
    """

    file = serializers.FileField()

    def validate_file(self, value):
        if not value.name.endswith(".csv"):
            raise serializers.ValidationError("Only CSV files are accepted.")
        return value

    MAX_ROWS = 1000

    def create(self, validated_data):
        csv_file = validated_data["file"]
        decoded = csv_file.read().decode("utf-8")
        reader = csv.DictReader(io.StringIO(decoded))

        rows = list(reader)
        if len(rows) > self.MAX_ROWS:
            raise serializers.ValidationError(
                f"CSV exceeds {self.MAX_ROWS} row limit."
            )

        school = self.context["request"].user.school
        # Pre-fetch existing emails globally (email is unique across all schools)
        csv_emails = [row.get("email", "").strip() for row in rows if row.get("email")]
        existing_emails = set(
            User.objects.filter(email__in=csv_emails).values_list("email", flat=True)
        )
        created_users = []
        errors = []

        for i, row in enumerate(rows, start=2):  # row 1 is the header
            email = row.get("email", "").strip()
            first_name = row.get("first_name", "").strip()
            last_name = row.get("last_name", "").strip()
            role = row.get("role", "").strip().upper()

            if not email or not first_name or not last_name:
                errors.append({"row": i, "error": "Missing required field(s)."})
                continue

            if role not in dict(User.Role.choices):
                errors.append({"row": i, "error": f"Invalid role: {role}"})
                continue

            if email in existing_emails:
                errors.append({"row": i, "error": f"Email already exists: {email}"})
                continue

            user = User(
                email=email,
                first_name=first_name,
                last_name=last_name,
                role=role,
                school=school,
            )
            user.set_unusable_password()
            created_users.append(user)
            # Track newly added emails to catch duplicates within the same CSV
            existing_emails.add(email)

        if created_users:
            User.objects.bulk_create(created_users)

        return {"created": len(created_users), "errors": errors}


class ChildSerializer(serializers.ModelSerializer):
    """Minimal representation of a parent's linked child."""

    class Meta:
        model = User
        fields = ["id", "email", "first_name", "last_name", "avatar"]
        read_only_fields = fields
