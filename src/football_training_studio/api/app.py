from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles

from ..config import AppConfig
from ..services import AppServices
from .routes import router


def create_app(config: AppConfig | None = None) -> FastAPI:
    config = config or AppConfig.from_environment()
    config.data_dir.mkdir(parents=True, exist_ok=True)
    app = FastAPI(title="Football Training Studio", version="0.1.0")
    app.state.config = config
    app.state.services = AppServices(config.data_dir)
    app.include_router(router)
    app.mount(
        "/",
        StaticFiles(directory=config.web_root, html=True),
        name="frontend",
    )
    return app
