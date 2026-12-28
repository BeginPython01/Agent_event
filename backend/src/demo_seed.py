"""Fill a SEPARATE local database with example data, for recording the demo video.

    python -m src.demo_seed                         # makes backend/demo.db (deletes an old one first)
    DATABASE_URL=sqlite:///./demo.db uvicorn src.api.app:app --reload     # Windows: see docs/submission/video-script.md

Why a separate file: the video needs a full, tidy screen (deadlines this week, a decision waiting,
a timeline), but your real database should only ever hold real data. This script refuses to touch
anything that isn't a new SQLite file, so it can never write fake rows into Supabase.

Say in the video that the screens use example data. The email -> calendar part is recorded live
with a real test email, so that part is real.
"""

import argparse
from datetime import date, timedelta
from pathlib import Path

from src.agent.actions import log_action
from src.db import Application, EventRow, SourceDocument, User, WatchedUrl, make_session_factory, user_profile
from src.eligibility import check_eligibility
from src.models import Eligibility, Event, FieldConfidence

NEWS = "https://mfu.ac.th/news/news-seminar.html"
CLEAR = FieldConfidence(registration_deadline=1, event_dates=1, eligibility=0.9)


def example_events(today: date) -> list[tuple[Event, str | None]]:
    """(event, board lane or None). Dates are relative to today so the demo never goes stale."""
    d = lambda n: today + timedelta(days=n)  # noqa: E731  (tiny helper, reads like "day n")
    return [
        (Event(name="Workshop Git & GitHub เบื้องต้น", category="workshop", registration_deadline=d(1), event_start=d(4),
               location="ห้อง S1-101", fee_amount=0, fee_currency="THB", organizer="ชมรมคอมพิวเตอร์", is_campus=True,
               activity_hours=3, eligibility=Eligibility(student_only=True), confidence=CLEAR), "drafting"),
        (Event(name="MFU Hackathon 2027: AI for Community", category="hackathon", registration_deadline=d(9),
               event_start=d(20), event_end=d(21), location="MFU Library", fee_amount=0, organizer="School of IT",
               is_campus=True, eligibility=Eligibility(allowed_levels=["undergraduate"]), confidence=CLEAR), "applied"),
        (Event(name="ค่ายอาสาพัฒนาชนบท ครั้งที่ 12", category="camp", registration_deadline=d(3), event_start=d(12),
               event_end=d(14), location="จ.เชียงราย", organizer="ชมรมอาสาพัฒนา", activity_hours=12,
               eligibility=Eligibility(), confidence=CLEAR), "interested"),
        (Event(name="Cloud Computing Talk (Online)", category="talk", registration_deadline=d(5), event_start=d(6),
               is_online=True, fee_amount=0, organizer="School of IT", eligibility=Eligibility(), confidence=CLEAR), None),
        (Event(name="AI Camp for Youth", category="camp", registration_deadline=d(6), event_start=d(15),
               organizer="Youth AI Club", eligibility=Eligibility(other_conditions="รับเยาวชน (ไม่ระบุช่วงอายุ)"),
               confidence=FieldConfidence(registration_deadline=1, event_dates=1, eligibility=0.4)), None),
        (Event(name="Research Methods Camp (ป.โท)", category="camp", registration_deadline=d(8), event_start=d(18),
               organizer="บัณฑิตวิทยาลัย", eligibility=Eligibility(allowed_levels=["postgraduate"]),
               confidence=CLEAR), None),
    ]


def seed(database_url: str, today: date | None = None) -> int:
    today = today or date.today()
    Session = make_session_factory(database_url)
    with Session() as db:
        user = User(birth_year=2007, university="Mae Fah Luang University", level="undergraduate", year_of_study=1,
                    major="Software Engineering", nationality="Thai", interests=["AI", "hackathon", "volunteer"])
        db.add(user)
        db.flush()
        db.add(WatchedUrl(user_id=user.id, url=NEWS, follow_pattern="news-detail"))
        u = [user.id]

        log_action(db, u, "read_source", "อ่านหน้า “ข่าวสัมมนา/อบรม” เจอข่าวใหม่ 6 ข่าว", source_ref=NEWS)
        log_action(db, u, "skip_unchanged", "หน้า “ประกาศสำนักวิชา” ไม่เปลี่ยน ข้ามการเรียก AI เพื่อประหยัดค่าใช้จ่าย",
                   source_ref="https://mfu.ac.th/news/news-announce.html")
        filtered = []
        for i, (event, lane) in enumerate(example_events(today), start=1):
            ref = f"https://mfu.ac.th/news/news-detail/demo-{i}"
            doc = SourceDocument(source_ref=ref, found_via=NEWS, content_hash=f"demo-{i}")
            db.add(doc)
            db.flush()
            event.source_ref = ref
            row = EventRow(document_id=doc.id, name=event.name, category=event.category, event_start=event.event_start,
                           registration_deadline=event.registration_deadline, data=event.model_dump(mode="json"))
            db.add(row)
            db.flush()
            log_action(db, u, "extract", f"อ่าน “{event.name}” เจอ 1 กิจกรรม", source_ref=ref)
            if lane:
                db.add(Application(user_id=user.id, event_id=row.id, lane=lane))
            result = check_eligibility(event, user_profile(user), today)
            if result.status == "not_eligible":
                filtered.append(f"{event.name}: {'; '.join(result.reasons)}")
        if filtered:
            log_action(db, u, "filter_out", f"ตัดออก {len(filtered)} งานที่คุณสมัครไม่ได้", reason="\n".join(filtered))
        log_action(db, u, "ask_user", "ค่ายอาสาพัฒนาชนบท แจ้งว่าอาจเลื่อนวัน แต่ยังไม่บอกวันใหม่",
                   reason="ผู้จัดแจ้งเปลี่ยนแปลงแต่ไม่มีวันที่ชัดเจน Scout เลยไม่ย้ายนัดเอง", autonomy="asked")
        log_action(db, u, "ask_user", "AI Camp for Youth ไม่ได้บอกช่วงอายุที่รับ จะใส่บอร์ด “สนใจ” ไว้ไหม",
                   reason="ข้อมูลคุณสมบัติไม่พอ ผลเช็กคือ “ไม่แน่ใจ” Scout เลยไม่ตัดออกและไม่ตัดสินใจแทน",
                   autonomy="asked")
        db.commit()
        return user.id


def main():
    parser = argparse.ArgumentParser(description="Make a demo database with example data (for the video).")
    parser.add_argument("--file", default="demo.db", help="SQLite file to create (default: demo.db)")
    args = parser.parse_args()
    path = Path(args.file)
    if path.suffix != ".db" or path.name == "scout.db":
        raise SystemExit("Use a new .db file name (not scout.db): this script only makes demo databases.")
    path.unlink(missing_ok=True)  # start clean every time, so the video looks the same on every take
    user_id = seed(f"sqlite:///{path}")
    print(f"demo database: {path.resolve()}  ·  demo user id: {user_id}")


if __name__ == "__main__":
    main()
