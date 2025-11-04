import sys

from loguru import logger


class Log:
    logger = logger

    def init_logger(self):
        self.logger.remove()
        self.logger.add(sys.stderr, level="ERROR")
        self.logger.add("../logs/server.log", rotation="8 MB", retention="10 days", level="ERROR",
                        format="{time:DD-MM-YYYY at HH:mm:ss} | {level} | {file}:{line} - {message}")