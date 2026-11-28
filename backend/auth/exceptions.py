from fastapi import status


class APIException(Exception):
    """Base class for exception, that must be handled."""

    detail: str
    status_code: int

    def __init__(self, **context: object) -> None:
        self.detail = self.detail.format(**context)
        super().__init__(self.detail)


class UserAlreadyExistError(APIException):
    """User with the given email already exists."""

    detail = 'Пользователь с email {email} уже существует'
    status_code = status.HTTP_409_CONFLICT


class InvalidCredentialsError(APIException):
    """Invalid credentials email:password."""

    detail = 'Неверный email или пароль'
    status_code = status.HTTP_401_UNAUTHORIZED


class InvalidAccessTokenError(APIException):
    """Access token is invalid."""

    detail = 'Недействительный токен доступа'
    status_code = status.HTTP_401_UNAUTHORIZED


class RefreshTokenExpiredError(APIException):
    """Refresh token has expired."""

    detail = 'Срок действия токена обновления истёк'
    status_code = status.HTTP_401_UNAUTHORIZED


class RefreshTokenReuseError(APIException):
    """Refresh token reuse was detected."""

    detail = 'Обнаружена повторная попытка использования токена обновления'
    status_code = status.HTTP_401_UNAUTHORIZED


class RefreshTokenInvalidError(APIException):
    """Refresh token is invalid."""

    detail = 'Недействительный токен обновления'
    status_code = status.HTTP_401_UNAUTHORIZED


class EmailNotConfirmedError(APIException):
    """Email is not confirmed."""

    detail = 'Электронная почта не подтверждена'
    status_code = status.HTTP_403_FORBIDDEN


class VerificationCodeInvalidError(APIException):
    """Verification code is invalid."""

    detail = 'Неверный или просроченный код подтверждения'
    status_code = status.HTTP_400_BAD_REQUEST


class PasswordInvalidError(APIException):
    """Current password is invalid."""

    detail = 'Неверный текущий пароль'
    status_code = status.HTTP_400_BAD_REQUEST


class EmailSameError(APIException):
    """New email is the same as old one."""

    detail = 'Новый email совпадает с текущим'
    status_code = status.HTTP_400_BAD_REQUEST
