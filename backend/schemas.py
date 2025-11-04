from pydantic import BaseModel
from typing import List, Optional, Dict, Any
from datetime import datetime

# Schemas para Message
class MessageBase(BaseModel):
    role: str
    content: str

class MessageCreate(MessageBase):
    conversation_id: Optional[int] = None
    sequence_order: int

class MessageResponse(MessageBase):
    id: int
    conversation_id: int
    created_at: datetime
    sequence_order: int
    
    class Config:
        from_attributes = True

# Schemas para Conversation
class ConversationBase(BaseModel):
    title: Optional[str] = None

class ConversationCreate(ConversationBase):
    pass

class ConversationResponse(ConversationBase):
    id: int
    created_at: datetime
    updated_at: Optional[datetime]
    message_count: int
    
    class Config:
        from_attributes = True

class ConversationWithMessages(ConversationResponse):
    messages: List[MessageResponse] = []

class ConversationListResponse(BaseModel):
    id: int
    title: Optional[str]
    created_at: datetime
    updated_at: Optional[datetime]
    message_count: int
    last_message_preview: Optional[str] = None  # Preview del último mensaje
    
    class Config:
        from_attributes = True

# Schemas para Analysis
class AnalysisBase(BaseModel):
    category: Optional[str] = None
    insights: Optional[List[str]] = None
    improvements: Optional[List[str]] = None
    recommendations: Optional[List[str]] = None

class AnalysisCreate(AnalysisBase):
    conversation_id: int

class AnalysisResponse(AnalysisBase):
    id: int
    conversation_id: int
    created_at: datetime
    
    class Config:
        from_attributes = True

# Schemas para búsqueda y paginación
class ConversationSearchParams(BaseModel):
    q: Optional[str] = None
    category: Optional[str] = None
    skip: int = 0
    limit: int = 20

class ConversationListResponseWrapper(BaseModel):
    conversations: List[ConversationListResponse]
    total: int
    page: int
    limit: int

# Schemas para Templates
class TemplateBase(BaseModel):
    title: str
    content: str
    category: str
    keywords: Optional[List[str]] = None

class TemplateCreate(TemplateBase):
    pass

class TemplateResponse(TemplateBase):
    id: int
    usage_count: int
    is_active: bool
    created_at: datetime
    updated_at: Optional[datetime]
    
    class Config:
        from_attributes = True

# Schemas para Métricas
class MetricsResponse(BaseModel):
    total_conversations: int
    total_messages: int
    conversations_by_category: Dict[str, int]
    conversations_by_date: List[Dict[str, Any]]
    average_messages_per_conversation: float
    most_active_categories: List[Dict[str, Any]]
    recent_trends: Dict[str, Any]

