"""Seed the database with dummy data for development."""

from datetime import date, timedelta

from django.db import migrations


def seed_data(apps, schema_editor):
    School = apps.get_model("schools", "School")
    User = apps.get_model("accounts", "User")
    ParentStudent = apps.get_model("accounts", "ParentStudent")
    Course = apps.get_model("courses", "Course")
    Enrollment = apps.get_model("courses", "Enrollment")
    AttendanceSession = apps.get_model("attendance", "AttendanceSession")
    AttendanceRecord = apps.get_model("attendance", "AttendanceRecord")
    Assignment = apps.get_model("assignments", "Assignment")
    Submission = apps.get_model("assignments", "Submission")
    Thread = apps.get_model("forum", "Thread")
    Reply = apps.get_model("forum", "Reply")

    from django.contrib.auth.hashers import make_password

    pw = make_password("password123")

    # ── School ──────────────────────────────────────────────────
    school = School.objects.create(
        name="Greenwood International Academy",
        slug="greenwood",
        settings={"timezone": "Asia/Seoul", "academic_year": "2025-2026"},
    )

    # ── Superuser (not tied to school) ──────────────────────────
    User.objects.create(
        email="admin@orbix.dev",
        password=pw,
        first_name="Super",
        last_name="Admin",
        role="ADMIN",
        is_staff=True,
        is_superuser=True,
        school=school,
    )

    # ── School Admin ────────────────────────────────────────────
    school_admin = User.objects.create(
        email="admin@greenwood.edu",
        password=pw,
        first_name="Rachel",
        last_name="Kim",
        role="ADMIN",
        school=school,
    )

    # ── Teachers ────────────────────────────────────────────────
    teachers = []
    teacher_data = [
        ("sarah.chen@greenwood.edu", "Sarah", "Chen"),
        ("james.park@greenwood.edu", "James", "Park"),
        ("emily.torres@greenwood.edu", "Emily", "Torres"),
        ("michael.reyes@greenwood.edu", "Michael", "Reyes"),
    ]
    for email, first, last in teacher_data:
        t = User.objects.create(
            email=email, password=pw, first_name=first, last_name=last,
            role="TEACHER", school=school,
        )
        teachers.append(t)

    # ── Students ────────────────────────────────────────────────
    students = []
    student_data = [
        ("alex.j@greenwood.edu", "Alex", "Johnson"),
        ("maya.p@greenwood.edu", "Maya", "Patel"),
        ("leo.k@greenwood.edu", "Leo", "Kim"),
        ("sofia.r@greenwood.edu", "Sofia", "Rodriguez"),
        ("ethan.w@greenwood.edu", "Ethan", "Wong"),
        ("chloe.l@greenwood.edu", "Chloe", "Lee"),
        ("noah.t@greenwood.edu", "Noah", "Tanaka"),
        ("ava.m@greenwood.edu", "Ava", "Martinez"),
        ("liam.b@greenwood.edu", "Liam", "Brown"),
        ("emma.d@greenwood.edu", "Emma", "Davis"),
        ("oliver.h@greenwood.edu", "Oliver", "Hernandez"),
        ("mia.c@greenwood.edu", "Mia", "Clark"),
    ]
    for email, first, last in student_data:
        s = User.objects.create(
            email=email, password=pw, first_name=first, last_name=last,
            role="STUDENT", school=school,
        )
        students.append(s)

    # ── Parents ─────────────────────────────────────────────────
    parents = []
    parent_data = [
        ("parent.johnson@gmail.com", "Robert", "Johnson"),
        ("parent.patel@gmail.com", "Priya", "Patel"),
        ("parent.kim@gmail.com", "Jiyoung", "Kim"),
    ]
    for email, first, last in parent_data:
        p = User.objects.create(
            email=email, password=pw, first_name=first, last_name=last,
            role="PARENT", school=school,
        )
        parents.append(p)

    # Link parents → students
    ParentStudent.objects.create(parent=parents[0], student=students[0])  # Robert → Alex
    ParentStudent.objects.create(parent=parents[1], student=students[1])  # Priya → Maya
    ParentStudent.objects.create(parent=parents[2], student=students[2])  # Jiyoung → Leo

    # ── Courses ─────────────────────────────────────────────────
    course_data = [
        (teachers[0], "Mathematics", "MATH-301", "Advanced algebra, geometry, and problem solving.", "10", "2025-2026"),
        (teachers[1], "Physics", "PHY-201", "Introduction to mechanics, thermodynamics, and waves.", "10", "2025-2026"),
        (teachers[2], "English Literature", "ENG-401", "Classic and contemporary literature analysis and creative writing.", "11", "2025-2026"),
        (teachers[3], "Biology", "BIO-301", "Cell biology, genetics, ecology, and human anatomy.", "10", "2025-2026"),
        (teachers[0], "Calculus", "MATH-401", "Limits, derivatives, integrals, and applications.", "11", "2025-2026"),
        (teachers[1], "Computer Science", "CS-101", "Introduction to programming, algorithms, and computational thinking.", "9", "2025-2026"),
    ]
    courses = []
    for teacher, title, code, desc, grade, year in course_data:
        c = Course.objects.create(
            school=school, teacher=teacher, title=title, code=code,
            description=desc, grade_level=grade, academic_year=year,
        )
        courses.append(c)

    # ── Enrollments ─────────────────────────────────────────────
    # Spread students across courses
    enrollment_map = {
        0: [0, 1, 2, 3, 4, 5, 6, 7],       # Math: 8 students
        1: [0, 1, 2, 3, 8, 9, 10],          # Physics: 7 students
        2: [4, 5, 6, 7, 8, 9, 10, 11],      # English: 8 students
        3: [0, 1, 2, 3, 4, 5, 11],          # Biology: 7 students
        4: [6, 7, 8, 9, 10, 11],            # Calculus: 6 students
        5: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], # CS: 10 students
    }
    for course_idx, student_indices in enrollment_map.items():
        for si in student_indices:
            Enrollment.objects.create(
                course=courses[course_idx], student=students[si], status="active",
            )

    # ── Attendance (last 5 school days for Math and Physics) ───
    today = date.today()
    weekdays = []
    d = today
    while len(weekdays) < 5:
        if d.weekday() < 5:  # Mon-Fri
            weekdays.append(d)
        d -= timedelta(days=1)
    weekdays.reverse()

    statuses = ["PRESENT", "PRESENT", "PRESENT", "PRESENT", "LATE", "ABSENT", "PRESENT", "EXCUSED"]

    for course_idx in [0, 1]:  # Math, Physics
        course = courses[course_idx]
        enrolled_students = [students[si] for si in enrollment_map[course_idx]]
        for day in weekdays:
            session = AttendanceSession.objects.create(
                course=course, date=day, created_by=course.teacher,
            )
            for i, student in enumerate(enrolled_students):
                AttendanceRecord.objects.create(
                    session=session,
                    student=student,
                    status=statuses[(i + day.toordinal()) % len(statuses)],
                )

    # ── Assignments ─────────────────────────────────────────────
    from django.utils import timezone as tz

    now = tz.now()
    assignment_data = [
        (courses[0], "Chapter 5 Homework", "Complete exercises 5.1 through 5.25.", now + timedelta(days=3), 100),
        (courses[0], "Midterm Practice", "Practice problems covering chapters 1-5.", now + timedelta(days=10), 50),
        (courses[1], "Lab Report: Pendulum", "Write up your findings from the pendulum experiment.", now + timedelta(days=5), 80),
        (courses[2], "Essay: Modern Poetry", "Write a 1000-word analysis of a contemporary poem.", now + timedelta(days=7), 100),
        (courses[3], "Cell Diagram Worksheet", "Label and describe the organelles of a eukaryotic cell.", now - timedelta(days=2), 40),
        (courses[5], "Hello World Program", "Write a Hello World program in Python and explain each line.", now + timedelta(days=4), 30),
    ]
    assignments = []
    for course, title, desc, due, max_score in assignment_data:
        a = Assignment.objects.create(
            course=course, title=title, description=desc,
            due_date=due, max_score=max_score, created_by=course.teacher,
        )
        assignments.append(a)

    # Some submissions for the past-due Biology assignment
    bio_assignment = assignments[4]
    for si in enrollment_map[3][:4]:  # First 4 Biology students
        Submission.objects.create(
            assignment=bio_assignment,
            student=students[si],
            file="submissions/dummy.pdf",
            score=round(30 + (si * 2.5), 2) if si < 3 else None,
            feedback="Good work!" if si < 3 else "",
            graded_at=now if si < 3 else None,
        )

    # ── Forum Threads ───────────────────────────────────────────
    t1 = Thread.objects.create(
        course=courses[0], author=students[0],
        title="How to solve quadratic equations?",
        body="I'm struggling with the quadratic formula. Can someone walk me through an example?",
    )
    Thread.objects.create(
        course=courses[0], author=teachers[0],
        title="Midterm Study Guide",
        body="Here are the key topics to focus on for the upcoming midterm. Make sure to review chapters 3-5.",
        is_pinned=True,
    )
    t3 = Thread.objects.create(
        course=courses[5], author=students[2],
        title="Python indentation errors",
        body="I keep getting IndentationError when running my code. What am I doing wrong?",
    )

    Reply.objects.create(
        thread=t1, author=students[1],
        body="You just plug a, b, and c into the formula: x = (-b ± √(b²-4ac)) / 2a. Let me know if you need a worked example!",
    )
    Reply.objects.create(
        thread=t1, author=teachers[0],
        body="Great question Alex! Maya's explanation is correct. I'll go over a few examples in class tomorrow.",
    )
    Reply.objects.create(
        thread=t3, author=teachers[1],
        body="Python uses whitespace for blocks. Make sure you're using either all spaces or all tabs, not mixing them. 4 spaces per indent is the standard.",
    )


def undo_seed(apps, schema_editor):
    """Remove all seeded data — reverse migration."""
    School = apps.get_model("schools", "School")
    School.objects.filter(slug="greenwood").delete()  # cascade deletes everything


class Migration(migrations.Migration):

    dependencies = [
        ("accounts", "0001_initial"),
        ("schools", "0001_initial"),
        ("courses", "0002_alter_course_unique_together"),
        ("attendance", "0001_initial"),
        ("assignments", "0001_initial"),
        ("forum", "0001_initial"),
    ]

    operations = [
        migrations.RunPython(seed_data, undo_seed),
    ]
