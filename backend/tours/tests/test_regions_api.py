from datetime import timedelta
from decimal import Decimal

from django.utils import timezone
from rest_framework.test import APIClient

from tours.management.commands.seed_data import DISPATCHER_EMAIL, DRIVER_MAJA_EMAIL
from tours.models import Customer, Order, Stop, Tour, Vehicle
from users.models import User

URL = "/api/orders/by-region/"


def make_customer(code, region):
    return Customer.objects.create(
        code=code, name=code, address="Ulica 1", postal_code="2000", city="Maribor", region=region,
    )


def make_order(customer, number, weight, pallets, status, deadline):
    return Order.objects.create(
        number=number,
        customer=customer,
        received_date=deadline,
        dispatch_deadline=deadline,
        weight_kg=Decimal(weight),
        pallets=Decimal(pallets),
        status=status,
    )


def remember_reason(order, reason):
    """Nedostavljeno naročilo dobi razlog prek zadnjega postanka"""
    tour = Tour.objects.create(
        dispatch_date=order.dispatch_deadline,
        vehicle=Vehicle.objects.create(
            registration_number=f"MB {order.number}", type=Vehicle.Type.VAN, max_load_kg=1200, pallet_spaces=4,
        ),
        driver=User.objects.get(email=DRIVER_MAJA_EMAIL),
        created_by=User.objects.get(email=DISPATCHER_EMAIL),
        status=Tour.Status.COMPLETED,
    )
    Stop.objects.create(
        tour=tour, order=order, sequence=1, result=Stop.Result.NOT_DELIVERED, reason=reason,
    )


def test_regions_sum_only_unassigned_orders(dispatcher_client, seeded):
    today = timezone.localdate()
    late_day = today - timedelta(days=10)
    podravska = make_customer("REG-A", "Testna A")
    pomurska = make_customer("REG-B", "Testna B")
    make_order(podravska, "REG-1", "10", "1", Order.Status.NEW, today)
    late = make_order(podravska, "REG-2", "20", "0.25", Order.Status.NOT_DELIVERED, late_day)
    remember_reason(late, "Stranka zaprta")
    make_order(podravska, "REG-3", "100", "4", Order.Status.PLANNED, today)
    make_order(pomurska, "REG-4", "5", "0.50", Order.Status.NEW, today)

    regions = {item["region"]: item for item in dispatcher_client.get(URL).data["regions"]}
    podravska_row = regions["Testna A"]
    assert podravska_row["order_count"] == 2
    assert podravska_row["total_weight_kg"] == Decimal("30")
    assert podravska_row["total_pallets"] == Decimal("1.25")
    assert [order["number"] for order in podravska_row["orders"]] == ["REG-2", "REG-1"]
    assert regions["Testna B"]["order_count"] == 1


def test_late_order_is_marked_and_not_delivered_keeps_reason(dispatcher_client, seeded):
    today = timezone.localdate()
    customer = make_customer("REG-C", "Testna C")
    late = make_order(customer, "REG-5", "8", "1", Order.Status.NOT_DELIVERED, today - timedelta(days=10))
    remember_reason(late, "Ni bilo nikogar")
    make_order(customer, "REG-6", "8", "1", Order.Status.NEW, today)

    orders = {}
    for region in dispatcher_client.get(URL).data["regions"]:
        for order in region["orders"]:
            orders[order["number"]] = order
    assert orders["REG-5"]["is_late"] is True
    assert orders["REG-5"]["status"] == "NOT_DELIVERED"
    assert orders["REG-5"]["not_delivered_reason"] == "Ni bilo nikogar"
    assert orders["REG-6"]["is_late"] is False
    assert orders["REG-6"]["not_delivered_reason"] == ""


def test_driver_cannot_open_regions(driver_client):
    assert driver_client.get(URL).status_code == 403


def test_anonymous_user_cannot_open_regions(seeded):
    assert APIClient().get(URL).status_code == 401
