"""The words of the page. What flies around the telephone has its own."""
from words3 import *
ES.update(flying=[
  [("plane", 6.6, -4.2, "Telegram"), ("mail", 7.4, .6, "Correo"), ("chat", -6.2, 3.6, "WhatsApp")],
  [("calendar", 6.8, -3.2, "Tu calendario"), ("number", -6.4, 3.8, "Cita confirmada")],
  [("bell", 6.6, -4, "Urgente"), ("support", 7, 2.4, "Persona de guardia"), ("number", -6.2, 3.8, "Llamada en curso")],
  [("number", 6.6, -4, "Llamada perdida"), ("chat", 7, 2, "Mensaje enviado"), ("calendar", -6.2, 4, "Cita nueva")],
  [("bars", 6.8, -3.6, "Tus llamadas"), ("crm", 7, 2.4, "Por contestar"), ("mail", -6.2, 3.8, "Cada semana")]])
EN.update(flying=[
  [("plane", 6.6, -4.2, "Telegram"), ("mail", 7.4, .6, "Email"), ("chat", -6.2, 3.6, "WhatsApp")],
  [("calendar", 6.8, -3.2, "Your calendar"), ("number", -6.4, 3.8, "Visit confirmed")],
  [("bell", 6.6, -4, "Urgent"), ("support", 7, 2.4, "Person on duty"), ("number", -6.2, 3.8, "Call in progress")],
  [("number", 6.6, -4, "Missed call"), ("chat", 7, 2, "Text sent"), ("calendar", -6.2, 4, "New visit")],
  [("bars", 6.8, -3.6, "Your calls"), ("crm", 7, 2.4, "To answer"), ("mail", -6.2, 3.8, "Every week")]])
ES.update(opening="Cargando", holdStop="Pausar", holdGo="Seguir")
EN.update(opening="Loading", holdStop="Pause", holdGo="Resume")
