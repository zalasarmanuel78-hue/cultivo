import uuid
from django.test import TransactionTestCase
from .models import Usuarios, Cultivos, RegistrosRiego, Cosechas
from datetime import date, datetime
from decimal import Decimal
from django.db import connection, IntegrityError
from .models import *

class CultivoCompletoModelsTest(TransactionTestCase):

    @classmethod
    def setUpClass(cls):
        super().setUpClass()

        prev_autocommit = connection.get_autocommit()
        connection.set_autocommit(True)

        try:
            with connection.cursor() as cursor:
                cursor.execute("""
                    CREATE TABLE IF NOT EXISTS usuarios (
                        id_usuarios INT AUTO_INCREMENT PRIMARY KEY,
                        username VARCHAR(50) NOT NULL UNIQUE,
                        email VARCHAR(100) NOT NULL UNIQUE,
                        password VARCHAR(128) NOT NULL,
                        rol VARCHAR(20) NULL,
                        fecha_registro DATETIME(6) NOT NULL
                    );
                """)

                cursor.execute("""
                    CREATE TABLE IF NOT EXISTS cultivos (
                        id_cultivos INT AUTO_INCREMENT PRIMARY KEY,
                        usuario_id INT NOT NULL,
                        nombre_tipo VARCHAR(100) NOT NULL,
                        ubicacion_torre VARCHAR(100) NOT NULL,
                        fecha_siembra DATE NOT NULL,
                        fecha_estimadad_cosecha DATE NULL,
                        estado VARCHAR(30) NULL,
                        CONSTRAINT fk_cultivos_usuario
                        FOREIGN KEY (usuario_id)
                        REFERENCES usuarios (id_usuarios)
                    );
                """)
        finally:
            connection.set_autocommit(prev_autocommit)

    def setUp(self):
        sufijo= uuid.uuid4().hex[:8]

        self.usuario = Usuarios.objects.create(
            username=f"ema_{sufijo}",
            email=f"ema_{sufijo}@gmail.com",
            password="12345",
            rol="productor"
        )

        self.cultivo = Cultivos.objects.create(
            usuario=self.usuario,
            nombre_tipo="lechuga",
            ubicacion_torre="Torre d - Nivel 4",
            fecha_siembra=date(2026,10,28),
            fecha_estimadad_cosecha=date(2026,10,31),
            estado="Cosechado"
        )
    def test_creacion_usuario(self):
        self.assertTrue(self.Usuario.username.startswith("juan"))
        self.assertEqual(self.Usuario.rol, "productor")
        self.assertIsNotNone(self.usuario.id_usuarios)

    def test_creacion_cultivo(self):
        self.assertEqual(self.Cultivo.nombre_tipo, "lechuga")
        self.assertEqual(self.Cultivo.usuario, self.usuario)
        self.assertEqual(self.Cultivo.estado, "Cosechado")
        self.assertIsNotNone(self.Cultivo.id_cultivos)

    def test_creacion_riego(self):
        self.riego = RegistrosRiego.objects.create(
            cultivos=self.cultivo,
            fecha_hora=datetime(2026, 11, 19, 9, 13, 0),
            litros_agua=Decimal("1.200"),
            observaciones="Solución: abonar | Notas: uikhjl"
        )

        self.assertEqual(self.riego.cultivos, self.cultivo)
        self.assertEqual(self.riego.litros_agua, Decimal("1.200"))
        self.assertIsNotNone(self.riego.id_riego)

    def test_creacion_cosecha(self):
        self.cosecha = Cosecha.objects.create(
            cultivo=self.cultivo,
            fecha_cosecha=date(2026, 11, 19),
            peso_total_kg=Decimal('1.70'),
            calidad="Deficiente",
            observaciones=" "
        )

        self.assertEqual(self.cosecha.cultivo, self.cultivo)
        self.assertEqual(self.cosecha.peso_total_Kg, 1.70)
        self.assertEqual(self.cosecha.calidad, "Deficiente")
        self.assertIsNotNone(self.cosecha.id_cosecha)

    def test_error_username_duplicado(self):
        with self.assertRaises(IntegrityError):
            with transaction.atomic():
                Usuarios.objects.create(
                    username=self.usuario.username,
                    email=f"otro_{uuid.uuid4().hex[:8]}@gmail.com",
                    password="otro_password",
                    rol="Empleado"
                )