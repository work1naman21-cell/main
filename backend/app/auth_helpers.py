from fastapi import Depends, HTTPException, status
from app.models import User
from app.auth import get_current_user

def get_current_manager_or_admin(
    current_user: User = Depends(get_current_user),
) -> User:
    """Shared dependency for manager/admin-only endpoints"""
    if current_user.role not in ("manager", "admin"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not enough permissions",
        )
    return current_user
