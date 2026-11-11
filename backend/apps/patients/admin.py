from django.contrib import admin
from simple_history.admin import SimpleHistoryAdmin

from .models import FolioCounter, Patient


@admin.register(Patient)
class PatientAdmin(SimpleHistoryAdmin):
    list_display = ["folio", "full_name", "mobile_phone", "status", "admission_date"]
    list_filter = ["status", "sex"]
    search_fields = ["folio", "first_name", "last_name", "mobile_phone"]
    readonly_fields = ["folio", "created_at", "updated_at"]


@admin.register(FolioCounter)
class FolioCounterAdmin(admin.ModelAdmin):
    list_display = ["year", "last"]
