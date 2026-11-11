from rest_framework import serializers

from .models import Patient


class PatientSerializer(serializers.ModelSerializer):
    full_name = serializers.CharField(read_only=True)
    age = serializers.IntegerField(read_only=True, allow_null=True)
    whatsapp_number = serializers.CharField(read_only=True, allow_null=True)

    class Meta:
        model = Patient
        fields = [
            "id",
            "folio",
            "admission_date",
            "first_name",
            "last_name",
            "full_name",
            "sex",
            "birth_date",
            "age",
            "mobile_phone",
            "whatsapp_number",
            "other_phone",
            "email",
            "marital_status",
            "occupation",
            "schooling",
            "emergency_contact",
            "emergency_phone",
            "chief_complaint",
            "status",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "folio", "created_at", "updated_at"]
