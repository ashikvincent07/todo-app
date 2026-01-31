from django.shortcuts import render

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import authentication, permissions

from django.contrib.auth.models import User

from tasks.serializers import UserSerializer,TaskSerializer

from tasks.models import Task



class SignUpView(APIView):

    def post(self,request,*args,**kwargs):

        data = request.data

        serializer_instance = UserSerializer(data=data) 

        if serializer_instance.is_valid():

            cleaned_data = serializer_instance.validated_data

            User.objects.create_user(**cleaned_data)

            return Response(data=serializer_instance.data)
        
        else:

            return Response(data=serializer_instance.errors)
        
    

from django.contrib.auth import authenticate

class LoginView(APIView):
    
    def post(self, request, *args, **kwargs):
        username = request.data.get("username")
        password = request.data.get("password")

        user = authenticate(username=username, password=password)

        if user:
            return Response(data={"message": "Login successful", "user": user.username})
        else:
            return Response(data={"message": "Invalid credentials"}, status=401)



class TaskCreateListView(APIView):

    authentication_classes = [authentication.BasicAuthentication]
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, *args, **kwargs):

        data = request.data

        serializer_instance = TaskSerializer(data=data)

        if serializer_instance.is_valid():

            serializer_instance.save(owner=request.user)

            return Response(data=serializer_instance.data)

        else:

            return Response(data=serializer_instance.errors)
        
    

    def get(self, request, *args, **kwargs):

        user = request.user

        qs = Task.objects.filter(owner=user)

        serializer_instance = TaskSerializer(qs, many=True)

        return Response(data=serializer_instance.data)



class TaskRetrieveUpdateDeleteView(APIView):

    def get(self, request, *args, **kwargs):

        try:

            id = kwargs.get("pk")

            user = request.user

            qs = Task.objects.get(id=id, owner=user)

            serializer_instance = TaskSerializer(qs)

            return Response(data=serializer_instance.data)
        
        except Exception as e:

            return Response(str(e))
        

    

    def put(self, request, *args, **kwargs):

        id = kwargs.get("pk")

        user = request.user

        data = request.data

        try:

            qs = Task.objects.get(id=id,owner=user)

            serializer_instance = TaskSerializer(qs, data=data)

            if serializer_instance.is_valid():

                serializer_instance.save(owner=user)

                return Response(data=serializer_instance.data)

            else:

                return Response(data=serializer_instance.errors, status=400)
            
        except Task.DoesNotExist:

            return Response({"detail": "Task not found."}, status=404)
        

    
    def delete(self, request, *args, **kwargs):

        id = kwargs.get("pk")

        user = request.user

        try:

            qs = Task.objects.get(id=id, owner=user)

            title = qs.title

            qs.delete()

            return Response({"detail" : f"{title} deleted"})

        except Task.DoesNotExist:

            return Response({"detail":"Task not found"}, status=404)


        

            






