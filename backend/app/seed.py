from sqlalchemy import select
from sqlalchemy.orm import Session

from app.config import settings
from app.models import User
from app.security import hash_password


def seed_admin(db: Session) -> None:
    existing = db.scalar(select(User).where(User.email == settings.admin_email))
    if existing is not None:
        return

    admin = User(
        email=settings.admin_email,
        password_hash=hash_password(settings.admin_password),
        is_admin=True,
    )
    db.add(admin)
    db.commit()
