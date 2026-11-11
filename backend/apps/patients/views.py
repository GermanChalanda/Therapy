from rest_framework import viewsets

from .models import Patient
from .serializers import PatientSerializer


class PatientViewSet(viewsets.ModelViewSet):
    """Pacientes de la fisioterapeuta que inició sesión.

    Nunca se devuelven pacientes de otra cuenta, aunque hoy solo haya una.
    """

    queryset = Patient.objects.none()  # para el esquema OpenAPI
    serializer_class = PatientSerializer
    filterset_fields = ["status", "sex"]
    search_fields = ["first_name", "last_name", "folio", "mobile_phone", "chief_complaint"]
    ordering_fields = ["first_name", "last_name", "admission_date", "created_at"]

    def get_queryset(self):
        return Patient.objects.filter(physio=self.request.user)

    def perform_create(self, serializer):
        serializer.save(physio=self.request.user)
