from datetime import date, timedelta
from decimal import Decimal

from django.utils import timezone
from rest_framework.test import APIClient

from tours.management.commands.seed_data import DISPATCHER_EMAIL, DRIVER_MAJA_EMAIL
from tours.models import Customer, Order, Tour, Vehicle
from tours.services import add_stop
from users.models import User

DAY = date(2020, 6, 1)
NEXT = date(2020, 6, 2)
URL = "/api/vehicle-utilization/"


def load_tour(vehicle, day, status, number, weight, pallets):
    """Osnutek z naročilom, nato status, ker add_stop zahteva osnutek"""
    tour = Tour.objects.create(
        dispatch_date=day,
        vehicle=vehicle,
        driver=User.objects.get(email=DRIVER_MAJA_EMAIL),
        created_by=User.objects.get(email=DISPATCHER_EMAIL),
    )
    if number:
        order = Order.objects.create(
            number=number,
            customer=Customer.objects.first(),
            received_date=day,
            dispatch_deadline=day,
            weight_kg=Decimal(weight),
            pallets=Decimal(pallets),
        )
        add_stop(tour, order)
    tour.status = status
    tour.save()
    return tour


def period(client, date_from=DAY, date_to=NEXT):
    return client.get(URL, {"date_from": date_from.isoformat(), "date_to": date_to.isoformat()})


def test_half_full_vehicle_is_not_marked_low(dispatcher_client, seeded):
    vehicle = Vehicle.objects.create(
        registration_number="MB UT-013", type=Vehicle.Type.VAN, max_load_kg=1200, pallet_spaces=4
    )
    load_tour(vehicle, DAY, Tour.Status.CONFIRMED, "UT-50", "600", "2")
    day = period(dispatcher_client, DAY, DAY).data["vehicles"][0]["days"][0]
    assert (day["weight_percent"], day["pallets_percent"]) == (Decimal("50.0"), Decimal("50.0"))
    assert day["weight_low"] is False
    assert day["pallets_low"] is False


def test_under_half_is_marked(dispatcher_client, seeded):
    vehicle = Vehicle.objects.create(
        registration_number="MB UT-013", type=Vehicle.Type.VAN, max_load_kg=1200, pallet_spaces=4
    )
    load_tour(vehicle, DAY, Tour.Status.IN_DELIVERY, "UT-25", "300", "1")
    day = period(dispatcher_client, DAY, DAY).data["vehicles"][0]["days"][0]
    assert (day["weight_percent"], day["pallets_percent"]) == (Decimal("25.0"), Decimal("25.0"))
    assert day["weight_low"] is True
    assert day["pallets_low"] is True


def test_draft_tour_is_excluded(dispatcher_client, seeded):
    vehicle = Vehicle.objects.create(
        registration_number="MB UT-013", type=Vehicle.Type.VAN, max_load_kg=1200, pallet_spaces=4
    )
    load_tour(vehicle, DAY, Tour.Status.DRAFT, "UT-DRAFT", "1200", "4")
    assert period(dispatcher_client, DAY, DAY).data["vehicles"] == []


def test_average_uses_only_days_with_a_counted_tour(dispatcher_client, seeded):
    vehicle = Vehicle.objects.create(
        registration_number="MB UT-013", type=Vehicle.Type.VAN, max_load_kg=1200, pallet_spaces=4
    )
    load_tour(vehicle, DAY, Tour.Status.CONFIRMED, "UT-A", "600", "2")
    load_tour(vehicle, NEXT, Tour.Status.COMPLETED, "UT-B", "1200", "4")
    vehicle_data = period(dispatcher_client).data["vehicles"][0]
    assert (vehicle_data["average_weight_percent"], vehicle_data["average_pallets_percent"]) == (
        Decimal("75.0"),
        Decimal("75.0"),
    )
    assert [day["date"] for day in vehicle_data["days"]] == ["2020-06-01", "2020-06-02"]


def test_default_period_is_the_last_seven_days(dispatcher_client, seeded):
    vehicle = Vehicle.objects.create(
        registration_number="MB UT-013", type=Vehicle.Type.VAN, max_load_kg=1200, pallet_spaces=4
    )
    today = timezone.localdate()
    load_tour(vehicle, today, Tour.Status.CONFIRMED, "UT-TODAY", "1200", "4")
    load_tour(vehicle, today - timedelta(days=10), Tour.Status.COMPLETED, "UT-OLD", "1200", "4")
    response = dispatcher_client.get(URL)
    assert response.data["date_from"] == today - timedelta(days=6)
    assert response.data["date_to"] == today
    days = next(item["days"] for item in response.data["vehicles"] if item["registration_number"] == "MB UT-013")
    assert [day["date"] for day in days] == [today.isoformat()]


def test_driver_cannot_open_utilization(driver_client):
    assert driver_client.get(URL).status_code == 403


def test_anonymous_user_cannot_open_utilization(seeded):
    assert APIClient().get(URL).status_code == 401


def test_administrator_can_open_utilization(seeded):
    client = APIClient()
    client.force_authenticate(User.objects.get(email="ana.novak@turaplan.si"))
    assert client.get(URL).status_code == 200


def test_invalid_date_returns_400(dispatcher_client):
    assert dispatcher_client.get(URL, {"date_from": "ne-datum"}).status_code == 400


def test_reversed_period_returns_400(dispatcher_client):
    response = dispatcher_client.get(URL, {"date_from": "2020-06-02", "date_to": "2020-06-01"})
    assert response.status_code == 400
