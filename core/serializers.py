from rest_framework import serializers
from .models import Employee, Project, Department

class EmployeeSerializer(serializers.ModelSerializer):
    department = serializers.PrimaryKeyRelatedField(
        required=False,
        allow_null=True,
        queryset=Department.objects.all()
    )
    projects = serializers.PrimaryKeyRelatedField(
        many=True,
        required=False,
        queryset=Project.objects.all()
    )
    
    class Meta:
        model = Employee
        fields = '__all__'

class ProjectSerializer(serializers.ModelSerializer):
    department = serializers.PrimaryKeyRelatedField(
        required=False,
        allow_null=True,
        queryset=Department.objects.all()
    )
    employees = serializers.PrimaryKeyRelatedField(
        many=True,
        required=False,
        queryset=Employee.objects.all()
    )
    
    class Meta:
        model = Project
        fields = '__all__'

class DepartmentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Department
        fields = '__all__'