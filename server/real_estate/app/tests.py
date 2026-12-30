from django.contrib.auth.hashers import check_password
from django.test import TestCase
from rest_framework.test import APIClient
from .models import UserTable, Property, Units

class UserCredentialTests(TestCase):
    def setUp(self):
        self.client = APIClient()

    def test_create_and_login_never_return_password(self):
        data = {'user_id': 'u1', 'firstname': 'Sam', 'lastname': 'Lee',
                'created_at': '2026-01-01', 'email': 'sam@example.test', 'password': 'sample-password'}
        response = self.client.post('/create_user/', data, format='json')
        self.assertEqual(response.status_code, 201)
        self.assertNotIn('password', response.data)
        user = UserTable.objects.get(user_id='u1')
        self.assertTrue(check_password('sample-password', user.password))
        response = self.client.get('/user/u1/')
        self.assertEqual(response.status_code, 200)
        self.assertNotIn('password', response.data['user_details'])
        response = self.client.post('/login/', {'email': data['email'], 'password': data['password']}, format='json')
        self.assertEqual(response.status_code, 200)

    def test_unknown_or_missing_credentials_are_rejected(self):
        for data in ({}, {'email': 'missing@example.test', 'password': 'wrong'}):
            response = self.client.post('/login/', data, format='json')
            self.assertEqual(response.status_code, 401)

    def test_listing_units_does_not_expose_owner_password(self):
        user = UserTable.objects.create(user_id='u1', firstname='Sam', lastname='Lee',
            created_at='2026-01-01', email='sam@example.test', password='sample-password')
        prop = Property.objects.create(property_id='p1', property_owner_id=user, features='Flat',
            propertyimage_link='https://example.test/image', addressline1='Street', pincode=12345,
            created_at='2026-01-01', city='City', state='State', country='Country')
        Units.objects.create(property_id=prop, unit_size=100, created_at='2026-01-01',
            unit_bhk_size='2', rent_value=1000)
        response = self.client.get('/unitlistview/')
        self.assertEqual(response.status_code, 200)
        self.assertNotIn('password', response.data[0]['owner_details'])
