import os

from django.core.management.base import BaseCommand

from users.models import User

# Testni uporabniki iz seed_data. Agent jih ne sme prepisati.
PROTECTED_EMAILS = {
    "ana.novak@turaplan.si",
    "dejan.zupan@turaplan.si",
    "vid.krajnc@turaplan.si",
    "maja.kovac@turaplan.si",
    "luka.horvat@turaplan.si",
    "nejc.potocnik@turaplan.si",
    "zan.kovacic@turaplan.si",
    "tilen.vidmar@turaplan.si",
    "anze.oblak@turaplan.si",
    "blaz.zupancic@turaplan.si",
    "eva.hribar@turaplan.si",
    "david.rupnik@turaplan.si",
    "jan.bizjak@turaplan.si",
    "matic.kolar@turaplan.si",
    "sara.petric@turaplan.si",
    "klemen.erjavec@turaplan.si",
    "primoz.znidarsic@turaplan.si",
    "admin@turaplan.si",
    "disponent@turaplan.si",
    "voznik@turaplan.si",
    "voznik2@turaplan.si",
    "voznik3@turaplan.si",
}


class Command(BaseCommand):
    """Ustvari disponenta za MCP strežnik, če sta geslo in e-pošta v okolju"""

    help = "Ustvari disponenta za MCP, če sta nastavljena DJANGO_AGENT_EMAIL in DJANGO_AGENT_PASSWORD."

    def handle(self, *args, **options):
        email = os.environ.get("DJANGO_AGENT_EMAIL", "").strip()
        password = os.environ.get("DJANGO_AGENT_PASSWORD", "")
        if not email or not password:
            self.stdout.write("Agentni uporabnik ni nastavljen, preskakujem.")
            return
        if email.lower() in PROTECTED_EMAILS:
            self.stderr.write("Agentni uporabnik ne sme biti eden od testnih uporabnikov.")
            return
        user = User.objects.filter(email=email).first()
        if user is None:
            User.objects.create_user(
                email=email,
                password=password,
                role=User.Role.DISPATCHER,
                first_name="Agent",
                last_name="MCP",
            )
            self.stdout.write("Agentni uporabnik je ustvarjen.")
            return
        user.role = User.Role.DISPATCHER
        user.is_active = True
        user.set_password(password)
        user.save()
        self.stdout.write("Agentni uporabnik je posodobljen.")
