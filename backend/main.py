from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from typing import List, Optional, Dict, Any
from sqlalchemy.orm import Session
import google.generativeai as genai
import os
import json
from datetime import datetime
from dotenv import load_dotenv

# Importar base de datos y modelos
from database import engine, get_db, Base
from models import Conversation, Message, Analysis, Template
import crud
from schemas import (
    ConversationCreate, ConversationResponse, ConversationWithMessages,
    ConversationListResponse, ConversationListResponseWrapper,
    ConversationSearchParams, MessageCreate, AnalysisCreate,
    AnalysisResponse as AnalysisResponseSchema,
    TemplateResponse, TemplateCreate, MetricsResponse
)

load_dotenv()

# Crear las tablas en la base de datos
Base.metadata.create_all(bind=engine)

app = FastAPI(title="Línea 110 - BogotáLimpIA", version="1.0.0")

# Configurar CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configurar Google AI SDK
api_key = os.getenv("GOOGLE_AI_API_KEY")
if api_key:
    genai.configure(api_key=api_key)
else:
    print("⚠️  GOOGLE_AI_API_KEY no encontrada. Asegúrate de configurarla en .env")

# Sistema de prompt especializado para gestión de residuos
SYSTEM_PROMPT = """Eres un asistente especializado en gestión de residuos y experiencia ciudadana para la Línea 110 de Bogotá.

Tu objetivo es:
1. Ayudar a entender y analizar la experiencia ciudadana con el servicio de gestión de residuos
2. Identificar oportunidades de mejora en el canal de WhatsApp de la Línea 110
3. Proponer soluciones para hacer la gestión más efectiva, cercana y accesible
4. Analizar solicitudes y categorizarlas para mejor atención

Áreas de conocimiento:
- Gestión de residuos sólidos
- Experiencia ciudadana en servicios públicos
- Canales de atención digital (especialmente WhatsApp)
- Accesibilidad y usabilidad de servicios públicos
- Mejoras en procesos de atención ciudadana

Siempre responde de manera clara, empática y orientada a soluciones. Cuando analices experiencias o solicitudes, identifica:
- Puntos de fricción
- Oportunidades de mejora
- Funcionalidades que podrían agregarse
- Mejores prácticas de atención ciudadana"""

# Modelos de Pydantic
class Message(BaseModel):
    role: str
    content: str

class ChatRequest(BaseModel):
    messages: List[Message]
    model: Optional[str] = "gemini-2.5-flash"
    analyze_mode: Optional[bool] = False  # Modo de análisis de experiencia
    conversation_id: Optional[int] = None  # ID de conversación existente (opcional)

class ChatResponse(BaseModel):
    message: str
    model: str
    conversation_id: Optional[int] = None  # ID de la conversación
    analysis: Optional[Dict[str, Any]] = None  # Análisis adicional si está en modo análisis

class AnalysisRequest(BaseModel):
    conversation: List[Message]
    focus_area: Optional[str] = None  # "usabilidad", "accesibilidad", "efectividad", etc.
    conversation_id: Optional[int] = None  # ID de conversación para guardar análisis

class AnalysisResponse(BaseModel):
    category: str
    insights: List[str]
    improvements: List[str]
    recommendations: List[str]

# Ya no necesitamos almacenamiento en memoria, usamos base de datos

@app.get("/")
async def root():
    return {
        "message": "Línea 110 - BogotáLimpIA API",
        "status": "ok",
        "purpose": "Análisis y mejora de experiencia ciudadana en gestión de residuos"
    }

@app.get("/health")
async def health():
    return {"status": "healthy", "api_key_configured": api_key is not None}

@app.post("/api/chat", response_model=ChatResponse)
async def chat(request: ChatRequest, db: Session = Depends(get_db)):
    """
    Endpoint principal para chatear con el agente especializado en gestión de residuos.
    Si analyze_mode está activado, también retorna análisis de la experiencia.
    Si se proporciona conversation_id, se agregan mensajes a esa conversación existente.
    Si no, se crea una nueva conversación.
    """
    if not api_key:
        raise HTTPException(
            status_code=500,
            detail="Google AI API Key no configurada. Configura GOOGLE_AI_API_KEY en .env"
        )
    
    try:
        # Obtener o crear conversación
        conversation_id = request.conversation_id
        if conversation_id:
            conversation = crud.get_conversation(db, conversation_id)
            if not conversation:
                raise HTTPException(status_code=404, detail="Conversación no encontrada")
            # Obtener mensajes existentes para determinar el siguiente sequence_order
            existing_messages = crud.get_messages_by_conversation(db, conversation_id)
            sequence_order = len(existing_messages) + 1
            # Si es conversación existente, solo guardar el último mensaje del usuario
            last_user_message = None
            for msg in reversed(request.messages):
                if msg.role == "user":
                    last_user_message = msg
                    break
            if last_user_message:
                message_create = MessageCreate(
                    conversation_id=conversation_id,
                    role=last_user_message.role,
                    content=last_user_message.content,
                    sequence_order=sequence_order
                )
                crud.create_message(db, message_create)
                sequence_order += 1
        else:
            # Crear nueva conversación
            conversation = crud.create_conversation(db, ConversationCreate())
            conversation_id = conversation.id
            sequence_order = 1
            # Guardar todos los mensajes del usuario en la nueva conversación
            for msg in request.messages:
                if msg.role == "user":
                    message_create = MessageCreate(
                        conversation_id=conversation_id,
                        role=msg.role,
                        content=msg.content,
                        sequence_order=sequence_order
                    )
                    crud.create_message(db, message_create)
                    sequence_order += 1
        
        # Configurar el modelo con contexto especializado
        model = genai.GenerativeModel(request.model)
        
        # Preparar el prompt con contexto del sistema
        full_prompt = f"{SYSTEM_PROMPT}\n\n"
        
        # Agregar historial de conversación
        for msg in request.messages[:-1]:
            if msg.role == "user":
                full_prompt += f"Usuario: {msg.content}\n\n"
            elif msg.role == "assistant":
                full_prompt += f"Asistente: {msg.content}\n\n"
        
        # Agregar el mensaje actual
        full_prompt += f"Usuario: {request.messages[-1].content}\n\nAsistente:"
        
        response = model.generate_content(full_prompt)
        
        # Guardar respuesta del asistente
        assistant_message = MessageCreate(
            conversation_id=conversation_id,
            role="assistant",
            content=response.text,
            sequence_order=sequence_order
        )
        crud.create_message(db, assistant_message)
        
        result = ChatResponse(
            message=response.text,
            model=request.model,
            conversation_id=conversation_id  # Agregar ID de conversación a la respuesta
        )
        
        # Si está en modo análisis, generar análisis adicional
        if request.analyze_mode:
            analysis = await generate_analysis(request.messages, response.text)
            result.analysis = analysis
        
        return result
    
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Error al generar respuesta: {str(e)}"
        )

@app.post("/api/chat/stream")
async def chat_stream(request: ChatRequest):
    """
    Endpoint para streaming de respuestas (SSE) con contexto especializado
    """
    if not api_key:
        raise HTTPException(
            status_code=500,
            detail="Google AI API Key no configurada"
        )
    
    from fastapi.responses import StreamingResponse
    import json
    
    async def generate():
        try:
            model = genai.GenerativeModel(request.model)
            
            # Preparar el prompt con contexto del sistema
            full_prompt = f"{SYSTEM_PROMPT}\n\n"
            
            # Agregar historial de conversación
            for msg in request.messages[:-1]:
                if msg.role == "user":
                    full_prompt += f"Usuario: {msg.content}\n\n"
                elif msg.role == "assistant":
                    full_prompt += f"Asistente: {msg.content}\n\n"
            
            # Agregar el mensaje actual
            full_prompt += f"Usuario: {request.messages[-1].content}\n\nAsistente:"
            
            # Generar respuesta con streaming
            response = model.generate_content(
                full_prompt,
                stream=True
            )
            
            for chunk in response:
                if chunk.text:
                    yield f"data: {json.dumps({'content': chunk.text})}\n\n"
            
            yield "data: [DONE]\n\n"
        
        except Exception as e:
            error_data = json.dumps({"error": str(e)})
            yield f"data: {error_data}\n\n"
    
    return StreamingResponse(generate(), media_type="text/event-stream")

@app.post("/api/analyze", response_model=AnalysisResponse)
async def analyze_experience(
    request: AnalysisRequest, 
    db: Session = Depends(get_db)
):
    """
    Analiza una conversación o experiencia para identificar mejoras
    en la gestión de residuos y el canal de WhatsApp.
    Si se proporciona conversation_id, se guarda el análisis en la BD.
    """
    if not api_key:
        raise HTTPException(
            status_code=500,
            detail="Google AI API Key no configurada"
        )
    
    try:
        model = genai.GenerativeModel("gemini-2.5-flash")
        
        # Construir prompt de análisis
        conversation_text = "\n".join([
            f"{msg.role}: {msg.content}" for msg in request.conversation
        ])
        
        focus_instruction = ""
        if request.focus_area:
            focus_instruction = f"\nEnfócate especialmente en: {request.focus_area}"
        
        analysis_prompt = f"""{SYSTEM_PROMPT}

Analiza la siguiente conversación/experiencia relacionada con la Línea 110 y gestión de residuos:
{focus_instruction}

Conversación:
{conversation_text}

Proporciona un análisis estructurado en formato JSON con:
1. "category": Categoriza el tipo de solicitud/experiencia (ej: "solicitud_recogida", "información", "reclamo", "sugerencia")
2. "insights": Lista de 3-5 insights clave sobre la experiencia
3. "improvements": Lista de 3-5 mejoras específicas que podrían implementarse
4. "recommendations": Lista de 3-5 recomendaciones para el canal de WhatsApp

Responde SOLO con el JSON, sin texto adicional."""

        response = model.generate_content(analysis_prompt)
        
        # Intentar parsear el JSON de la respuesta
        try:
            # Limpiar la respuesta para extraer JSON
            response_text = response.text.strip()
            # Remover markdown code blocks si existen
            if "```json" in response_text:
                response_text = response_text.split("```json")[1].split("```")[0].strip()
            elif "```" in response_text:
                response_text = response_text.split("```")[1].split("```")[0].strip()
            
            analysis_data = json.loads(response_text)
            
            analysis_result = AnalysisResponse(
                category=analysis_data.get("category", "general"),
                insights=analysis_data.get("insights", []),
                improvements=analysis_data.get("improvements", []),
                recommendations=analysis_data.get("recommendations", [])
            )
            
            # Guardar análisis en la base de datos si hay conversation_id
            if request.conversation_id:
                analysis_create = AnalysisCreate(
                    conversation_id=request.conversation_id,
                    category=analysis_result.category,
                    insights=analysis_result.insights,
                    improvements=analysis_result.improvements,
                    recommendations=analysis_result.recommendations
                )
                crud.create_analysis(db, analysis_create)
            
            return analysis_result
            
        except json.JSONDecodeError:
            # Si no se puede parsear, retornar análisis básico
            return AnalysisResponse(
                category="general",
                insights=["No se pudo analizar automáticamente"],
                improvements=["Revisar la conversación manualmente"],
                recommendations=["Mejorar el formato de respuesta del análisis"]
            )
    
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Error al analizar: {str(e)}"
        )

async def generate_analysis(messages: List[Message], response_text: str) -> Dict[str, Any]:
    """Genera un análisis rápido de la conversación"""
    try:
        model = genai.GenerativeModel("gemini-2.5-flash")
        
        conversation_text = "\n".join([f"{msg.role}: {msg.content}" for msg in messages])
        
        quick_analysis_prompt = f"""Analiza rápidamente esta conversación sobre gestión de residuos y proporciona:
- Tipo de solicitud principal
- Un insight clave
- Una sugerencia de mejora

Conversación:
{conversation_text}

Responde en máximo 3 líneas."""
        
        analysis_response = model.generate_content(quick_analysis_prompt)
        
        return {
            "quick_analysis": analysis_response.text,
            "timestamp": datetime.now().isoformat()
        }
    except:
        return {"error": "No se pudo generar análisis"}

@app.get("/api/categories")
async def get_categories():
    """
    Obtiene las categorías disponibles para clasificar solicitudes
    """
    return {
        "categories": [
            {
                "id": "solicitud_recogida",
                "name": "Solicitud de Recogida",
                "description": "Solicitudes relacionadas con recolección de residuos"
            },
            {
                "id": "informacion",
                "name": "Información",
                "description": "Consultas sobre horarios, tipos de residuos, puntos de recolección"
            },
            {
                "id": "reclamo",
                "name": "Reclamo",
                "description": "Quejas o problemas con el servicio"
            },
            {
                "id": "sugerencia",
                "name": "Sugerencia",
                "description": "Propuestas de mejora o nuevas funcionalidades"
            },
            {
                "id": "experiencia_usuario",
                "name": "Experiencia de Usuario",
                "description": "Feedback sobre la experiencia con el canal"
            },
            {
                "id": "accesibilidad",
                "name": "Accesibilidad",
                "description": "Temas relacionados con accesibilidad del servicio"
            }
        ]
    }

@app.get("/api/models")
async def get_models():
    """
    Obtener lista de modelos disponibles
    """
    try:
        models = genai.list_models()
        available_models = [
            {"name": m.name, "display_name": m.display_name}
            for m in models if 'generateContent' in m.supported_generation_methods
        ]
        return {"models": available_models}
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Error al obtener modelos: {str(e)}"
        )

# ==================== NUEVOS ENDPOINTS DE CONVERSACIONES ====================

@app.get("/api/conversations", response_model=ConversationListResponseWrapper)
async def get_conversations(
    skip: int = 0,
    limit: int = 20,
    search: Optional[str] = None,
    category: Optional[str] = None,
    db: Session = Depends(get_db)
):
    """
    Obtiene lista de conversaciones con paginación y filtros
    """
    try:
        conversations, total = crud.get_conversations(
            db, skip=skip, limit=limit, search=search, category=category
        )
        
        # Convertir a formato de respuesta con preview del último mensaje
        conversation_list = []
        for conv in conversations:
            # Obtener el último mensaje para preview
            last_message = crud.get_messages_by_conversation(db, conv.id)
            last_message_preview = None
            if last_message:
                last_msg = last_message[-1]
                last_message_preview = last_msg.content[:100] + ("..." if len(last_msg.content) > 100 else "")
            
            conversation_list.append(ConversationListResponse(
                id=conv.id,
                title=conv.title,
                created_at=conv.created_at,
                updated_at=conv.updated_at,
                message_count=conv.message_count,
                last_message_preview=last_message_preview
            ))
        
        return ConversationListResponseWrapper(
            conversations=conversation_list,
            total=total,
            page=skip // limit + 1,
            limit=limit
        )
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Error al obtener conversaciones: {str(e)}"
        )

@app.get("/api/conversations/{conversation_id}", response_model=ConversationWithMessages)
async def get_conversation(
    conversation_id: int,
    db: Session = Depends(get_db)
):
    """
    Obtiene una conversación específica con todos sus mensajes
    """
    conversation = crud.get_conversation_with_messages(db, conversation_id)
    if not conversation:
        raise HTTPException(status_code=404, detail="Conversación no encontrada")
    
    return conversation

@app.post("/api/conversations", response_model=ConversationResponse)
async def create_conversation(
    conversation: ConversationCreate,
    db: Session = Depends(get_db)
):
    """
    Crea una nueva conversación vacía
    """
    try:
        new_conversation = crud.create_conversation(db, conversation)
        return new_conversation
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Error al crear conversación: {str(e)}"
        )

@app.delete("/api/conversations/{conversation_id}")
async def delete_conversation(
    conversation_id: int,
    db: Session = Depends(get_db)
):
    """
    Elimina una conversación y todos sus mensajes/análisis relacionados
    """
    success = crud.delete_conversation(db, conversation_id)
    if not success:
        raise HTTPException(status_code=404, detail="Conversación no encontrada")
    
    return {"success": True, "message": "Conversación eliminada correctamente"}

@app.get("/api/conversations/{conversation_id}/analysis", response_model=AnalysisResponseSchema)
async def get_conversation_analysis(
    conversation_id: int,
    db: Session = Depends(get_db)
):
    """
    Obtiene el análisis más reciente de una conversación
    """
    analysis = crud.get_analysis_by_conversation(db, conversation_id)
    if not analysis:
        raise HTTPException(status_code=404, detail="No se encontró análisis para esta conversación")
    
    return analysis

# ==================== ENDPOINTS DE TEMPLATES ====================

@app.get("/api/templates", response_model=List[TemplateResponse])
async def get_templates(
    category: Optional[str] = None,
    search: Optional[str] = None,
    db: Session = Depends(get_db)
):
    """
    Obtiene plantillas disponibles. Puede filtrar por categoría o buscar por palabras clave.
    """
    from sqlalchemy import or_
    
    query = db.query(Template).filter(Template.is_active == 1)
    
    if category:
        query = query.filter(Template.category == category)
    
    if search:
        query = query.filter(
            or_(
                Template.title.ilike(f"%{search}%"),
                Template.content.ilike(f"%{search}%")
            )
        )
    
    templates = query.order_by(Template.usage_count.desc()).all()
    return templates

@app.get("/api/templates/suggest", response_model=List[TemplateResponse])
async def suggest_templates(
    message: str,
    category: Optional[str] = None,
    db: Session = Depends(get_db)
):
    """
    Sugiere plantillas basadas en el contenido del mensaje del usuario.
    Analiza el mensaje y sugiere las plantillas más relevantes.
    """
    from sqlalchemy import or_
    
    query = db.query(Template).filter(Template.is_active == 1)
    
    if category:
        query = query.filter(Template.category == category)
    
    all_templates = query.all()
    
    # Calcular relevancia basada en keywords y contenido
    scored_templates = []
    message_lower = message.lower()
    
    for template in all_templates:
        score = 0
        # Buscar coincidencias en keywords
        if template.keywords:
            keywords_list = template.keywords if isinstance(template.keywords, list) else json.loads(template.keywords) if isinstance(template.keywords, str) else []
            for keyword in keywords_list:
                if keyword.lower() in message_lower:
                    score += 2
        
        # Buscar coincidencias en título
        if template.title.lower() in message_lower:
            score += 3
        
        # Buscar coincidencias en contenido
        if any(word in message_lower for word in template.content.lower().split()[:10]):
            score += 1
        
        if score > 0:
            scored_templates.append((template, score))
    
    # Ordenar por score y retornar top 5
    scored_templates.sort(key=lambda x: x[1], reverse=True)
    return [template for template, _ in scored_templates[:5]]

@app.post("/api/templates/{template_id}/use")
async def use_template(
    template_id: int,
    db: Session = Depends(get_db)
):
    """
    Marca una plantilla como usada (incrementa contador de uso)
    """
    template = db.query(Template).filter(Template.id == template_id).first()
    if not template:
        raise HTTPException(status_code=404, detail="Plantilla no encontrada")
    
    template.usage_count += 1
    db.commit()
    db.refresh(template)
    
    return {"success": True, "usage_count": template.usage_count}

# ==================== ENDPOINTS DE MÉTRICAS ====================

@app.get("/api/metrics", response_model=MetricsResponse)
async def get_metrics(
    db: Session = Depends(get_db)
):
    """
    Obtiene métricas agregadas del sistema
    """
    from sqlalchemy import func, case
    from datetime import datetime, timedelta
    
    # Total de conversaciones
    total_conversations = db.query(Conversation).count()
    
    # Total de mensajes
    total_messages = db.query(Message).count()
    
    # Conversaciones por categoría (basado en análisis)
    conversations_by_category = {}
    analyses = db.query(Analysis.category, func.count(Analysis.id)).group_by(Analysis.category).all()
    for category, count in analyses:
        if category:
            conversations_by_category[category] = count
    
    # Conversaciones por fecha (últimos 30 días)
    thirty_days_ago = datetime.now() - timedelta(days=30)
    conversations_by_date = db.query(
        func.date(Conversation.created_at).label('date'),
        func.count(Conversation.id).label('count')
    ).filter(
        Conversation.created_at >= thirty_days_ago
    ).group_by(
        func.date(Conversation.created_at)
    ).all()
    
    conversations_by_date_list = [
        {"date": str(date), "count": count}
        for date, count in conversations_by_date
    ]
    
    # Promedio de mensajes por conversación
    avg_messages = total_messages / total_conversations if total_conversations > 0 else 0
    
    # Categorías más activas
    most_active = sorted(
        conversations_by_category.items(),
        key=lambda x: x[1],
        reverse=True
    )[:5]
    
    most_active_categories = [
        {"category": cat, "count": count}
        for cat, count in most_active
    ]
    
    # Tendencias recientes
    last_7_days = datetime.now() - timedelta(days=7)
    last_7_days_count = db.query(Conversation).filter(
        Conversation.created_at >= last_7_days
    ).count()
    
    previous_7_days = datetime.now() - timedelta(days=14)
    previous_7_days_count = db.query(Conversation).filter(
        Conversation.created_at >= previous_7_days,
        Conversation.created_at < last_7_days
    ).count()
    
    trend_change = 0
    if previous_7_days_count > 0:
        trend_change = ((last_7_days_count - previous_7_days_count) / previous_7_days_count) * 100
    
    return MetricsResponse(
        total_conversations=total_conversations,
        total_messages=total_messages,
        conversations_by_category=conversations_by_category,
        conversations_by_date=conversations_by_date_list,
        average_messages_per_conversation=round(avg_messages, 2),
        most_active_categories=most_active_categories,
        recent_trends={
            "last_7_days": last_7_days_count,
            "previous_7_days": previous_7_days_count,
            "trend_change": round(trend_change, 2),
            "trend_direction": "up" if trend_change > 0 else "down" if trend_change < 0 else "stable"
        }
    )

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)

