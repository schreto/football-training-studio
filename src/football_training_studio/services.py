from pathlib import Path
import threading

from .domain.archive import ArchiveService
from .domain.catalog import CatalogService
from .domain.designs import DesignService
from .domain.planning import PlanningService


class AppServices:
    def __init__(self, data_dir: Path):
        lock = threading.RLock()
        self.archive = ArchiveService(data_dir, lock)
        self.designs = DesignService(data_dir, lock)
        self.planning = PlanningService(data_dir)
        self.catalog = CatalogService(data_dir)
