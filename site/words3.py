"""The words of the page, in both languages. The ones that did not change come from before."""
from words2 import *

ES.update(
  h1=("Tu negocio contesta.", "Aunque tú no puedas."),
  title="IONI automations: un asistente de IA que contesta tu teléfono",
  callsTitle="Mira cómo contesta", pause="Pausar", resume="Seguir", again="Repetir", read="Leer toda la llamada", back="Volver a la llamada",
  pocketTitle="Todo te llega al celular", extraNote="Se agrega si lo necesitas.",
  chapters=["notice", "book", "urgent", "missed", "week"], added=("missed", "week"),
  also="También recuerda la cita un día antes, pide la reseña después y anota cada llamada en Google Sheets o en tu CRM.",
  sentence=("Contesta para ", " y ", "."),
  machine=[("phone", "date", ("Llamada", "¿Tienen cita el martes?"), ("Cita agendada", "Martes, 10:00 a. m.")),
           ("chat", "note", ("WhatsApp", "Que me llamen mañana"), ("Recado en Telegram", "Llamarle mañana")),
           ("page", "table", ("Chat de tu página", "¿Cuánto cuesta al mes?"), ("Respondido y anotado", "Con el precio que aprobaste"))],
  rulesShort=[("«Buenas noches. Soy el asistente de IA».", 0), ("«Ese precio te lo confirma el equipo».", 1), ("«Para ver tu cita, dime tu nombre y el día».", 2), ("«Llevas 240 de tus 300 minutos».", 3)],
  small=dict(now="ahora", day="Sábado", tuesday="Martes", hours=["9:00", "10:00", "11:00", "12:00", "1:00", "2:00", "3:00"], busy="Ocupado", free="Libre", visit="Primera consulta",
    urgent="Llamada urgente", by="Te la pasa tu asistente", number="(214) 555-0188", why="No funciona el sistema de pagos y abren en una hora", take="Contestar", leave="Rechazar",
    missed="Llamada perdida, 3:12 p. m.", thread=[("us", "Hola, somos Inmobiliaria Monteluz. Vimos tu llamada. ¿En qué te ayudamos?"), ("them", "Quiero ver un departamento."), ("us", "Claro. ¿Qué día te queda bien?"), ("them", "El jueves en la tarde.")],
    week="Tu semana", letters=["L", "M", "M", "J", "V", "S", "D"], toDo="Por contestar", who=[("Raúl Mena", "Abrir una empresa"), ("Luis Peña", "Llamarle después de las 5")]),
  calcAsk="¿Cuántos minutos hablan contigo al mes?", minutes="minutos")
EN.update(
  h1=("Your business answers.", "Even when you can't."),
  callsTitle="See how it answers", pause="Pause", resume="Resume", again="Play again", read="Read the whole call", back="Back to the call",
  pocketTitle="It all reaches your phone", extraNote="Added if you need it.",
  chapters=["notice", "book", "urgent", "missed", "week"], added=("missed", "week"),
  also="It can also remind them of the visit the day before, ask for a review afterwards, and write down every call in Google Sheets or your CRM.",
  sentence=("It answers for ", " and ", "."),
  machine=[("phone", "date", ("Phone call", "Any time free on Tuesday?"), ("Visit booked", "Tuesday, 10:00 AM")),
           ("chat", "note", ("WhatsApp", "Please call me tomorrow"), ("Message in Telegram", "Call them tomorrow")),
           ("page", "table", ("Website chat", "How much is it a month?"), ("Answered and noted", "With the price you approved"))],
  rulesShort=[("“Good evening. I'm the AI assistant.”", 0), ("“The team will confirm that price.”", 1), ("“To check your visit, tell me your name and the day.”", 2), ("“You have used 240 of your 300 minutes.”", 3)],
  small=dict(now="now", day="Saturday", tuesday="Tuesday", hours=["9:00", "10:00", "11:00", "12:00", "1:00", "2:00", "3:00"], busy="Busy", free="Free", visit="First consultation",
    urgent="Urgent call", by="Passed on by your assistant", number="(214) 555-0188", why="Payment system down, opening in an hour", take="Answer", leave="Decline",
    missed="Missed call, 3:12 PM", thread=[("us", "Hi, this is Monteluz Realty. We saw your call. How can we help?"), ("them", "I'd like to see an apartment."), ("us", "Of course. What day works for you?"), ("them", "Thursday afternoon.")],
    week="Your week", letters=["M", "T", "W", "T", "F", "S", "S"], toDo="To answer", who=[("Raul Mena", "Start a company"), ("Luis Peña", "Call him after 5")]),
  calcAsk="How many minutes do people talk with you a month?", minutes="minutes")

import re
def curly(v):
    """The apostrophes of a printed page."""
    if isinstance(v, str): return re.sub(r"(?<=\w)'(?=\w)", "\u2019", v)
    if isinstance(v, dict): return {k: curly(x) for k, x in v.items()}
    if isinstance(v, (list, tuple)): return type(v)(curly(x) for x in v)
    return v
EN.update({k: curly(v) for k, v in EN.items() if k not in ("message", "demo", "other", "up", "root", "work")})
