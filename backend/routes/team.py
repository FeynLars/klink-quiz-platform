from flask import Blueprint, request, jsonify
from src.models.quiz import db, Quiz, Team, Question, Answer

team_bp = Blueprint('team', __name__)

@team_bp.route('/join', methods=['POST'])
def join_quiz():
    """Join a quiz with quiz code and team name"""
    try:
        data = request.get_json()
        
        if not data or 'quiz_code' not in data or 'team_name' not in data:
            return jsonify({'error': 'Quiz code and team name are required'}), 400
        
        quiz_code = data['quiz_code']
        team_name = data['team_name']
        
        # Find quiz by code
        quiz = Quiz.query.filter_by(quiz_code=quiz_code).first()
        if not quiz:
            return jsonify({'error': 'Quiz not found'}), 404
        
        # Check if team name already exists in this quiz
        existing_team = Team.query.filter_by(quiz_id=quiz.id, name=team_name).first()
        if existing_team:
            return jsonify({'error': 'Team name already taken'}), 400
        
        # Create new team
        team = Team(
            quiz_id=quiz.id,
            name=team_name
        )
        
        db.session.add(team)
        db.session.commit()
        
        response_data = team.to_dict()
        response_data['quiz'] = quiz.to_dict()
        
        return jsonify(response_data), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@team_bp.route('/teams/<int:team_id>/answer', methods=['POST'])
def submit_answer(team_id):
    """Submit an answer for current question"""
    try:
        team = Team.query.get_or_404(team_id)
        quiz = team.quiz
        data = request.get_json()
        
        if not data or 'answer' not in data:
            return jsonify({'error': 'Answer is required'}), 400
        
        if quiz.status != 'active':
            return jsonify({'error': 'Quiz is not active'}), 400
        
        # Get current question
        if quiz.current_question_index >= len(quiz.questions):
            return jsonify({'error': 'No current question'}), 400
        
        current_question = quiz.questions[quiz.current_question_index]
        
        # Check if team already answered this question
        existing_answer = Answer.query.filter_by(
            team_id=team_id,
            question_id=current_question.id
        ).first()
        
        if existing_answer:
            return jsonify({'error': 'Already answered this question'}), 400
        
        # Create answer
        answer = Answer(
            team_id=team_id,
            question_id=current_question.id,
            answer_text=data['answer']
        )
        
        # Auto-grade if possible
        is_correct = False
        points_awarded = 0
        
        if current_question.correct_answer:
            # Simple text comparison (case-insensitive)
            if data['answer'].lower().strip() == current_question.correct_answer.lower().strip():
                is_correct = True
                points_awarded = current_question.points
        
        answer.is_correct = is_correct
        answer.points_awarded = points_awarded
        
        # Update team score
        team.total_score += points_awarded
        
        db.session.add(answer)
        db.session.commit()
        
        return jsonify({
            'answer': answer.to_dict(),
            'team': team.to_dict()
        }), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@team_bp.route('/teams/<int:team_id>/quiz-status', methods=['GET'])
def get_quiz_status(team_id):
    """Get current quiz status for team"""
    try:
        team = Team.query.get_or_404(team_id)
        quiz = team.quiz
        
        response = {
            'quiz': quiz.to_dict(),
            'team': team.to_dict()
        }
        
        # Add current question if quiz is active
        if quiz.status == 'active' and quiz.current_question_index < len(quiz.questions):
            current_question = quiz.questions[quiz.current_question_index]
            response['current_question'] = current_question.to_dict()
            
            # Check if team has answered
            answer = Answer.query.filter_by(
                team_id=team_id,
                question_id=current_question.id
            ).first()
            response['has_answered'] = answer is not None
        
        return jsonify(response), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

