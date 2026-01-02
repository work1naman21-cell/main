from datetime import datetime, timedelta
from typing import Optional
from jose import JWTError, jwt
import bcrypt
from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.orm import Session
from app.config import settings
from app.database import get_db
from app.models import User

# oauth2_scheme = OAuth2PasswordBearer(tokenUrl="auth/token")
oauth2_scheme = OAuth2PasswordBearer(
    tokenUrl="auth/token",
    auto_error=True
)


def verify_password(plain_password: str, hashed_password: str) -> bool:
    try:
        return bcrypt.checkpw(plain_password.encode('utf-8'), hashed_password.encode('utf-8'))
    except Exception:
        return False


def get_password_hash(password: str) -> str:
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')


def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, settings.SECRET_KEY, algorithm=settings.ALGORITHM)
    return encoded_jwt


def get_current_user(token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)) -> User:
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    
    # Debug logging
    import logging
    logger = logging.getLogger(__name__)
    logger.info(f" =>[AUTH] get_current_user called, token received: {bool(token)}, token length: {len(token) if token else 0}")
    
    if not token:
        logger.error("=> [AUTH] No token provided")
        raise credentials_exception
    
    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        user_id_str = payload.get("sub")
        if user_id_str is None:
            logger.error("=> [AUTH] No user_id in token payload")
            raise credentials_exception
        
        # Convert user_id from string to int (since we store it as string in JWT)
        try:
            user_id: int = int(user_id_str)
        except (ValueError, TypeError):
            logger.error(f"=> [AUTH] Invalid user_id format in token: {user_id_str}")
            raise credentials_exception
        
        logger.info(f"=> [AUTH] Token decoded successfully, user_id: {user_id}")
    except JWTError as e:
        logger.error(f"=> [AUTH] JWT decode error: {str(e)}")
        raise credentials_exception
    except Exception as e:
        logger.error(f"=> [AUTH] Unexpected error: {str(e)}")
        raise credentials_exception
    
    user = db.query(User).filter(User.user_id == user_id).first()
    if user is None:
        logger.error(f"=> [AUTH] User not found for user_id: {user_id}")
        raise credentials_exception
    
    logger.info(f"=> [AUTH] User authenticated: {user.email}")
    return user

