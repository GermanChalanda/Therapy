import warnings

from .base import *  # noqa: F403
from .base import env

DEBUG = env.bool("DJANGO_DEBUG", default=True)

# El frontend de Vite (5180) llama a la API a través de su proxy, así que
# comparten origen. Estos orígenes sirven si se abre la API directo.
CSRF_TRUSTED_ORIGINS = env.list(
    "DJANGO_CSRF_TRUSTED_ORIGINS",
    default=["http://localhost:5180", "http://127.0.0.1:5180"],
)

EMAIL_BACKEND = "django.core.mail.backends.console.EmailBackend"

# En desarrollo no existe staticfiles/ hasta correr collectstatic.
warnings.filterwarnings("ignore", message="No directory at", module="whitenoise.base")
