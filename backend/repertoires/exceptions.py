from fastapi import status


class APIException(Exception):
    """Base class for exception, that must be handled."""

    detail: str
    status_code: int

    def __init__(self, **context: object) -> None:
        self.detail = self.detail.format(**context)
        super().__init__(self.detail)


class InvalidAccessTokenError(APIException):
    """Access token is invalid."""

    detail = 'Недействительный токен доступа'
    status_code = status.HTTP_401_UNAUTHORIZED


class RepertoireNotFoundError(APIException):
    """Repertoire was not found."""

    detail = 'Репертуар не найден'
    status_code = status.HTTP_404_NOT_FOUND


class LineNotFoundError(APIException):
    """Line was not found."""

    detail = 'Вариант дебюта не найден'
    status_code = status.HTTP_404_NOT_FOUND


class RootLineDeletionError(APIException):
    """Root line cannot be deleted."""

    detail = 'Нельзя удалить корневой вариант дебюта'
    status_code = status.HTTP_400_BAD_REQUEST


class ParentLineMovesUpdateError(APIException):
    """Parent line moves cannot be updated."""

    detail = 'Нельзя изменить ходы родительского варианта'
    status_code = status.HTTP_400_BAD_REQUEST


class InvalidLineMovesError(APIException):
    """Line moves are invalid."""

    detail = 'Некорректная последовательность ходов'
    status_code = status.HTTP_400_BAD_REQUEST


class RepertoireRevisionConflictError(APIException):
    """Repertoire revision conflict."""

    detail = 'Конфликт версий репертуара'
    status_code = status.HTTP_409_CONFLICT


class RootLineAlreadyExistsError(APIException):
    """Root line already exists."""

    detail = 'Корневой вариант уже существует'
    status_code = status.HTTP_409_CONFLICT


class InvalidLineRelationshipError(APIException):
    """Line relationship is invalid."""

    detail = 'Некорректная связь между вариантами'
    status_code = status.HTTP_409_CONFLICT


class DatabaseCheckConstraintError(APIException):
    """Database check constraint was violated."""

    detail = 'Переданы некорректные данные'
    status_code = status.HTTP_422_UNPROCESSABLE_CONTENT


class DatabaseConnectionError(APIException):
    """Database connection failed."""

    detail = 'База данных временно недоступна'
    status_code = status.HTTP_503_SERVICE_UNAVAILABLE


class DatabaseError(APIException):
    """Unexpected database error occurred."""

    detail = 'Внутренняя ошибка сервера'
    status_code = status.HTTP_500_INTERNAL_SERVER_ERROR
