from sqlalchemy.orm import Session
from sqlalchemy import or_, desc, asc
from typing import List, Optional
from datetime import datetime

from models import Conversation, Message, Analysis
from schemas import (
    ConversationCreate, MessageCreate, AnalysisCreate,
    ConversationListResponse
)

# ==================== CONVERSATIONS ====================

def create_conversation(db: Session, conversation: ConversationCreate) -> Conversation:
    """Crea una nueva conversación"""
    db_conversation = Conversation(**conversation.dict())
    db.add(db_conversation)
    db.commit()
    db.refresh(db_conversation)
    return db_conversation

def get_conversation(db: Session, conversation_id: int) -> Optional[Conversation]:
    """Obtiene una conversación por ID"""
    return db.query(Conversation).filter(Conversation.id == conversation_id).first()

def get_conversations(
    db: Session, 
    skip: int = 0, 
    limit: int = 20,
    search: Optional[str] = None,
    category: Optional[str] = None
) -> tuple[List[Conversation], int]:
    """Obtiene lista de conversaciones con filtros"""
    query = db.query(Conversation)
    
    # Búsqueda por texto (en título o mensajes)
    if search:
        # Buscar en conversaciones que tengan mensajes con el texto
        query = query.join(Message).filter(
            or_(
                Conversation.title.ilike(f"%{search}%"),
                Message.content.ilike(f"%{search}%")
            )
        ).distinct()
    
    # Filtrar por categoría (si hay análisis)
    if category:
        query = query.join(Analysis).filter(Analysis.category == category).distinct()
    
    # Obtener total antes de paginar
    total = query.count()
    
    # Ordenar por fecha de actualización (más recientes primero)
    conversations = query.order_by(desc(Conversation.updated_at)).offset(skip).limit(limit).all()
    
    return conversations, total

def update_conversation(db: Session, conversation_id: int, title: Optional[str] = None) -> Optional[Conversation]:
    """Actualiza una conversación"""
    conversation = get_conversation(db, conversation_id)
    if conversation:
        if title:
            conversation.title = title
        conversation.updated_at = datetime.now()
        db.commit()
        db.refresh(conversation)
    return conversation

def delete_conversation(db: Session, conversation_id: int) -> bool:
    """Elimina una conversación y todos sus mensajes/análisis relacionados"""
    conversation = get_conversation(db, conversation_id)
    if conversation:
        db.delete(conversation)
        db.commit()
        return True
    return False

def get_conversation_with_messages(db: Session, conversation_id: int) -> Optional[Conversation]:
    """Obtiene una conversación con todos sus mensajes ordenados"""
    conversation = db.query(Conversation).filter(Conversation.id == conversation_id).first()
    if conversation:
        # Los mensajes ya están cargados por la relación, pero los ordenamos
        conversation.messages = sorted(conversation.messages, key=lambda m: m.sequence_order)
    return conversation

# ==================== MESSAGES ====================

def create_message(db: Session, message: MessageCreate) -> Message:
    """Crea un nuevo mensaje"""
    db_message = Message(**message.dict())
    db.add(db_message)
    
    # Actualizar contador de mensajes en la conversación
    conversation = get_conversation(db, message.conversation_id)
    if conversation:
        conversation.message_count += 1
        conversation.updated_at = datetime.now()
        # Generar título automático si no existe (usar primeros 50 caracteres del primer mensaje)
        if not conversation.title and message.role == "user":
            conversation.title = message.content[:50] + ("..." if len(message.content) > 50 else "")
    
    db.commit()
    db.refresh(db_message)
    return db_message

def get_messages_by_conversation(db: Session, conversation_id: int) -> List[Message]:
    """Obtiene todos los mensajes de una conversación ordenados"""
    return db.query(Message).filter(
        Message.conversation_id == conversation_id
    ).order_by(asc(Message.sequence_order)).all()

# ==================== ANALYSES ====================

def create_analysis(db: Session, analysis: AnalysisCreate) -> Analysis:
    """Crea un nuevo análisis"""
    db_analysis = Analysis(**analysis.dict())
    db.add(db_analysis)
    db.commit()
    db.refresh(db_analysis)
    return db_analysis

def get_analysis_by_conversation(db: Session, conversation_id: int) -> Optional[Analysis]:
    """Obtiene el análisis más reciente de una conversación"""
    return db.query(Analysis).filter(
        Analysis.conversation_id == conversation_id
    ).order_by(desc(Analysis.created_at)).first()

def get_all_analyses_by_conversation(db: Session, conversation_id: int) -> List[Analysis]:
    """Obtiene todos los análisis de una conversación"""
    return db.query(Analysis).filter(
        Analysis.conversation_id == conversation_id
    ).order_by(desc(Analysis.created_at)).all()

