from django.contrib.auth.models import AbstractUser


class User(AbstractUser):
    """Usuario de la app (la fisioterapeuta).

    Se define desde el inicio un modelo propio para poder agregar campos
    después (cédula profesional, firma, foto) sin migraciones dolorosas.
    """

    class Meta:
        verbose_name = "usuario"
        verbose_name_plural = "usuarios"

    @property
    def display_name(self) -> str:
        return self.get_full_name() or self.username
