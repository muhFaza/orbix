from django.db import migrations


def add_second_child_link(apps, schema_editor):
    User = apps.get_model("accounts", "User")
    ParentStudent = apps.get_model("accounts", "ParentStudent")

    try:
        parent = User.objects.get(email="parent.johnson@gmail.com")
        student = User.objects.get(email="sofia.r@greenwood.edu")
        ParentStudent.objects.get_or_create(parent=parent, student=student)
    except User.DoesNotExist:
        pass  # seed data not present


def remove_second_child_link(apps, schema_editor):
    ParentStudent = apps.get_model("accounts", "ParentStudent")
    ParentStudent.objects.filter(
        parent__email="parent.johnson@gmail.com",
        student__email="sofia.r@greenwood.edu",
    ).delete()


class Migration(migrations.Migration):

    dependencies = [
        ("accounts", "0003_alter_user_school"),
    ]

    operations = [
        migrations.RunPython(add_second_child_link, remove_second_child_link),
    ]
