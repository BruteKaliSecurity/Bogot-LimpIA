from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey, JSON
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from database import Base

class Conversation(Base):
    __tablename__ = "conversations"
    
    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, nullable=True)  # Título generado automáticamente
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    message_count = Column(Integer, default=0)
    
    # Relaciones
    messages = relationship("Message", back_populates="conversation", cascade="all, delete-orphan")
    analyses = relationship("Analysis", back_populates="conversation", cascade="all, delete-orphan")

class Message(Base):
    __tablename__ = "messages"
    
    id = Column(Integer, primary_key=True, index=True)
    conversation_id = Column(Integer, ForeignKey("conversations.id"), nullable=False)
    role = Column(String, nullable=False)  # 'user' o 'assistant'
    content = Column(Text, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    sequence_order = Column(Integer, nullable=False)  # Orden en la conversación
    
    # Relaciones
    conversation = relationship("Conversation", back_populates="messages")

class Analysis(Base):
    __tablename__ = "analyses"
    
    id = Column(Integer, primary_key=True, index=True)
    conversation_id = Column(Integer, ForeignKey("conversations.id"), nullable=False)
    category = Column(String, nullable=True)
    insights = Column(JSON, nullable=True)  # Lista de insights
    improvements = Column(JSON, nullable=True)  # Lista de mejoras
    recommendations = Column(JSON, nullable=True)  # Lista de recomendaciones
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    # Relaciones
    conversation = relationship("Conversation", back_populates="analyses")

class Template(Base):
    __tablename__ = "templates"
    
    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, nullable=False)
    content = Column(Text, nullable=False)
    category = Column(String, nullable=False)  # solicitud_recogida, informacion, etc.
    keywords = Column(JSON, nullable=True)  # Palabras clave para sugerencias
    usage_count = Column(Integer, default=0)
    is_active = Column(Integer, default=1)  # 1 = activo, 0 = inactivo
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

