from flask_sqlalchemy import SQLAlchemy
from datetime import datetime
import json

db = SQLAlchemy()

class Quiz(db.Model):
    __tablename__ = 'quiz'
    
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(200), nullable=False)
    description = db.Column(db.Text)
    quiz_code = db.Column(db.String(6), unique=True, nullable=False)  # 6-digit code for teams
    status = db.Column(db.String(20), default='created')  # created, active, paused, finished
    current_question_index = db.Column(db.Integer, default=0)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    # Relationships
    questions = db.relationship('Question', backref='quiz', lazy=True, cascade='all, delete-orphan')
    teams = db.relationship('Team', backref='quiz', lazy=True, cascade='all, delete-orphan')
    
    def to_dict(self):
        return {
            'id': self.id,
            'title': self.title,
            'description': self.description,
            'quiz_code': self.quiz_code,
            'status': self.status,
            'current_question_index': self.current_question_index,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'question_count': len(self.questions),
            'team_count': len(self.teams)
        }

class Question(db.Model):
    __tablename__ = 'question'
    
    id = db.Column(db.Integer, primary_key=True)
    quiz_id = db.Column(db.Integer, db.ForeignKey('quiz.id'), nullable=False)
    text = db.Column(db.Text, nullable=False)
    question_type = db.Column(db.String(50), default='text')  # text, multiple_choice
    options = db.Column(db.Text)  # JSON string for multiple choice options
    correct_answer = db.Column(db.Text)
    points = db.Column(db.Integer, default=1)
    order = db.Column(db.Integer, nullable=False)
    
    def to_dict(self):
        return {
            'id': self.id,
            'quiz_id': self.quiz_id,
            'text': self.text,
            'question_type': self.question_type,
            'options': json.loads(self.options) if self.options else [],
            'points': self.points,
            'order': self.order
        }
    
    def to_dict_with_answer(self):
        """Include correct answer - only for quizmaster"""
        data = self.to_dict()
        data['correct_answer'] = self.correct_answer
        return data

class Team(db.Model):
    __tablename__ = 'team'
    
    id = db.Column(db.Integer, primary_key=True)
    quiz_id = db.Column(db.Integer, db.ForeignKey('quiz.id'), nullable=False)
    name = db.Column(db.String(100), nullable=False)
    total_score = db.Column(db.Integer, default=0)
    bonus_points = db.Column(db.Integer, default=0)
    joined_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    # Relationships
    answers = db.relationship('Answer', backref='team', lazy=True)
    
    def to_dict(self):
        return {
            'id': self.id,
            'quiz_id': self.quiz_id,
            'name': self.name,
            'total_score': self.total_score + self.bonus_points,
            'bonus_points': self.bonus_points,
            'joined_at': self.joined_at.isoformat() if self.joined_at else None
        }

class Answer(db.Model):
    __tablename__ = 'answer'
    
    id = db.Column(db.Integer, primary_key=True)
    team_id = db.Column(db.Integer, db.ForeignKey('team.id'), nullable=False)
    question_id = db.Column(db.Integer, db.ForeignKey('question.id'), nullable=False)
    answer_text = db.Column(db.Text)
    is_correct = db.Column(db.Boolean)
    points_awarded = db.Column(db.Integer, default=0)
    submitted_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'team_id': self.team_id,
            'question_id': self.question_id,
            'answer_text': self.answer_text,
            'is_correct': self.is_correct,
            'points_awarded': self.points_awarded,
            'submitted_at': self.submitted_at.isoformat() if self.submitted_at else None
        }

