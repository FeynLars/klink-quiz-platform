from flask import Blueprint, request, jsonify
from src.models.quiz import db, Quiz, Question, Team, Answer
import random
import string

quiz_bp = Blueprint('quiz', __name__)

def generate_quiz_code():
    """Generate a unique 6-digit quiz code"""
    while True:
        code = ''.join(random.choices(string.digits, k=6))
        if not Quiz.query.filter_by(quiz_code=code).first():
            return code

@quiz_bp.route('/quizzes', methods=['GET'])
def get_quizzes():
    """Get all quizzes with pagination"""
    try:
        page = request.args.get('page', 1, type=int)
        per_page = request.args.get('per_page', 10, type=int)
        status_filter = request.args.get('status')
        
        query = Quiz.query
        
        if status_filter:
            query = query.filter_by(status=status_filter)
        
        pagination = query.order_by(Quiz.created_at.desc()).paginate(
            page=page, per_page=per_page, error_out=False
        )
        
        quizzes = []
        for quiz in pagination.items:
            # Count questions and teams
            question_count = Question.query.filter_by(quiz_id=quiz.id).count()
            team_count = Team.query.filter_by(quiz_id=quiz.id).count()
            
            quiz_data = {
                'id': quiz.id,
                'title': quiz.title,
                'description': quiz.description,
                'status': quiz.status,
                'quiz_code': quiz.quiz_code,
                'current_question_index': quiz.current_question_index,
                'question_count': question_count,
                'team_count': team_count,
                'created_at': quiz.created_at.isoformat() if quiz.created_at else None
            }
            quizzes.append(quiz_data)
        
        return jsonify({
            'quizzes': quizzes,
            'pagination': {
                'page': pagination.page,
                'pages': pagination.pages,
                'per_page': pagination.per_page,
                'total': pagination.total,
                'has_next': pagination.has_next,
                'has_prev': pagination.has_prev
            }
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@quiz_bp.route('/quizzes', methods=['POST'])
def create_quiz():
    """Create a new quiz"""
    try:
        data = request.get_json()
        
        if not data or 'title' not in data:
            return jsonify({'error': 'Title is required'}), 400
        
        quiz = Quiz(
            title=data['title'],
            description=data.get('description', ''),
            quiz_code=generate_quiz_code()
        )
        
        db.session.add(quiz)
        db.session.commit()
        
        return jsonify(quiz.to_dict()), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@quiz_bp.route('/quizzes/<int:quiz_id>', methods=['GET'])
def get_quiz(quiz_id):
    """Get quiz details"""
    try:
        quiz = Quiz.query.get_or_404(quiz_id)
        return jsonify(quiz.to_dict()), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@quiz_bp.route('/quizzes/<int:quiz_id>/questions', methods=['POST'])
def add_question(quiz_id):
    """Add a question to quiz"""
    try:
        quiz = Quiz.query.get_or_404(quiz_id)
        data = request.get_json()
        
        if not data or 'text' not in data:
            return jsonify({'error': 'Question text is required'}), 400
        
        # Get next order number
        max_order = db.session.query(db.func.max(Question.order)).filter_by(quiz_id=quiz_id).scalar() or 0
        
        question = Question(
            quiz_id=quiz_id,
            text=data['text'],
            question_type=data.get('question_type', 'text'),
            options=data.get('options'),
            correct_answer=data.get('correct_answer'),
            points=data.get('points', 1),
            order=max_order + 1
        )
        
        db.session.add(question)
        db.session.commit()
        
        return jsonify(question.to_dict_with_answer()), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@quiz_bp.route('/quizzes/<int:quiz_id>/questions', methods=['GET'])
def get_questions(quiz_id):
    """Get all questions for a quiz"""
    try:
        quiz = Quiz.query.get_or_404(quiz_id)
        questions = Question.query.filter_by(quiz_id=quiz_id).order_by(Question.order).all()
        
        # Return with answers for quizmaster
        return jsonify([q.to_dict_with_answer() for q in questions]), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@quiz_bp.route('/quizzes/<int:quiz_id>/start', methods=['POST'])
def start_quiz(quiz_id):
    """Start the quiz"""
    try:
        quiz = Quiz.query.get_or_404(quiz_id)
        
        if not quiz.questions:
            return jsonify({'error': 'Cannot start quiz without questions'}), 400
        
        quiz.status = 'active'
        quiz.current_question_index = 0
        db.session.commit()
        
        return jsonify(quiz.to_dict()), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@quiz_bp.route('/quizzes/<int:quiz_id>/next', methods=['POST'])
def next_question(quiz_id):
    """Move to next question"""
    try:
        quiz = Quiz.query.get_or_404(quiz_id)
        
        if quiz.current_question_index < len(quiz.questions) - 1:
            quiz.current_question_index += 1
        else:
            quiz.status = 'finished'
        
        db.session.commit()
        return jsonify(quiz.to_dict()), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@quiz_bp.route('/quizzes/<int:quiz_id>/current-question', methods=['GET'])
def get_current_question(quiz_id):
    """Get current question for teams"""
    try:
        quiz = Quiz.query.get_or_404(quiz_id)
        
        if quiz.status != 'active':
            return jsonify({'error': 'Quiz is not active'}), 400
        
        if quiz.current_question_index >= len(quiz.questions):
            return jsonify({'error': 'Quiz finished'}), 400
        
        question = quiz.questions[quiz.current_question_index]
        # Don't include correct answer for teams
        return jsonify(question.to_dict()), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@quiz_bp.route('/quizzes/<int:quiz_id>/teams', methods=['GET'])
def get_teams(quiz_id):
    """Get all teams and scores"""
    try:
        quiz = Quiz.query.get_or_404(quiz_id)
        teams = Team.query.filter_by(quiz_id=quiz_id).all()
        
        # Sort by total score (including bonus)
        teams_data = [team.to_dict() for team in teams]
        teams_data.sort(key=lambda x: x['total_score'], reverse=True)
        
        return jsonify(teams_data), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@quiz_bp.route('/quizzes/<int:quiz_id>/teams/<int:team_id>/bonus', methods=['POST'])
def add_bonus_points(quiz_id, team_id):
    """Add bonus points to a team"""
    try:
        team = Team.query.filter_by(id=team_id, quiz_id=quiz_id).first_or_404()
        data = request.get_json()
        
        points = data.get('points', 0)
        team.bonus_points += points
        db.session.commit()
        
        return jsonify(team.to_dict()), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

