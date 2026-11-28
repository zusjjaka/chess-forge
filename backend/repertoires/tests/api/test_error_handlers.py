
import uuid
from unittest.mock import AsyncMock

import pytest
from httpx import ASGITransport, AsyncClient

from api.dependencies import (
    get_current_user_id,
    get_repertoire_service,
)
from exceptions import (
    DatabaseConnectionError,
    DatabaseError,
    LineNotFoundError,
    RepertoireNotFoundError,
    RepertoireRevisionConflictError,
    RootLineDeletionError,
)
from main import app


@pytest.mark.asyncio
@pytest.mark.parametrize(
    (
        'exception',
        'status_code',
        'detail',
    ),
    [
        (
            RepertoireNotFoundError(),
            404,
            'Репертуар не найден',
        ),
        (
            LineNotFoundError(),
            404,
            'Вариант дебюта не найден',
        ),
        (
            RootLineDeletionError(),
            400,
            'Нельзя удалить корневой вариант дебюта',
        ),
        (
            RepertoireRevisionConflictError(),
            409,
            'Конфликт версий репертуара',
        ),
    ],
)
async def test_api_exception_handler(
    exception: Exception,
    status_code: int,
    detail: str,
) -> None:
    async def raise_exception(
        *args: object,
        **kwargs: object,
    ) -> object:
        raise exception

    service = AsyncMock()
    service.get.side_effect = raise_exception

    app.dependency_overrides[
        get_current_user_id
    ] = lambda: uuid.uuid4()

    app.dependency_overrides[
        get_repertoire_service
    ] = lambda: service

    try:
        async with AsyncClient(
            transport=ASGITransport(app=app),
            base_url='http://test',
        ) as client:
            response = await client.get(
                f'/api/v1/repertoires/{uuid.uuid4()}',
            )

        assert response.status_code == status_code
        assert response.json() == {
            'detail': detail,
        }

        service.get.assert_awaited_once()
    finally:
        app.dependency_overrides.clear()


@pytest.mark.asyncio
async def test_database_error_handler() -> None:
    service = AsyncMock()
    service.get.side_effect = DatabaseError()

    app.dependency_overrides[
        get_current_user_id
    ] = lambda: uuid.uuid4()

    app.dependency_overrides[
        get_repertoire_service
    ] = lambda: service

    try:
        async with AsyncClient(
            transport=ASGITransport(app=app),
            base_url='http://test',
        ) as client:
            response = await client.get(
                f'/api/v1/repertoires/{uuid.uuid4()}',
            )

        assert response.status_code == 500
        assert response.json() == {
            'detail': 'Внутренняя ошибка сервера',
        }

        service.get.assert_awaited_once()
    finally:
        app.dependency_overrides.clear()


@pytest.mark.asyncio
async def test_database_connection_error_handler() -> None:
    service = AsyncMock()
    service.get.side_effect = DatabaseConnectionError()

    app.dependency_overrides[
        get_current_user_id
    ] = lambda: uuid.uuid4()

    app.dependency_overrides[
        get_repertoire_service
    ] = lambda: service

    try:
        async with AsyncClient(
            transport=ASGITransport(app=app),
            base_url='http://test',
        ) as client:
            response = await client.get(
                f'/api/v1/repertoires/{uuid.uuid4()}',
            )

        assert response.status_code == 503
        assert response.json() == {
            'detail': 'База данных временно недоступна',
        }

        service.get.assert_awaited_once()
    finally:
        app.dependency_overrides.clear()
