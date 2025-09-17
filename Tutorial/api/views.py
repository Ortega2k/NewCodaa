from rest_framework.decorators import api_view
from rest_framework.response import Response


@api_view(["GET"])
def health(request):
    return Response({"status": "ok"})


@api_view(["GET"])
def sample_data(request):
    return Response({
        "message": "Hello from Django DRF",
        "items": [
            {"id": 1, "name": "Alpha"},
            {"id": 2, "name": "Beta"},
        ],
    })
