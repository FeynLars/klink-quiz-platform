from flask import Blueprint, request, jsonify
import pandas as pd
import io
from src.models.quiz import Quiz, Question, db
import random
import string

excel_bp = Blueprint('excel', __name__)

def generate_quiz_code():
    """Generate a unique 6-digit quiz code"""
    return ''.join(random.choices(string.digits, k=6))

@excel_bp.route('/upload', methods=['POST'])
def upload_excel():
    """Upload Excel/CSV file and create quiz with questions"""
    try:
        if 'file' not in request.files:
            return jsonify({'error': 'No file uploaded'}), 400
        
        file = request.files['file']
        if file.filename == '':
            return jsonify({'error': 'No file selected'}), 400
        
        # Get quiz metadata from form
        quiz_title = request.form.get('title', 'Imported Quiz')
        quiz_description = request.form.get('description', 'Quiz imported from Excel/CSV')
        
        # Read the file
        try:
            if file.filename.endswith('.csv'):
                df = pd.read_csv(file)
            else:
                df = pd.read_excel(file)
        except Exception as e:
            return jsonify({'error': f'Error reading file: {str(e)}'}), 400
        
        # Validate required columns
        required_columns = ['question', 'answer']
        missing_columns = [col for col in required_columns if col not in df.columns.str.lower()]
        
        if missing_columns:
            return jsonify({
                'error': f'Missing required columns: {missing_columns}. Required: question, answer. Optional: points'
            }), 400
        
        # Normalize column names to lowercase
        df.columns = df.columns.str.lower()
        
        # Create quiz
        quiz_code = generate_quiz_code()
        quiz = Quiz(
            title=quiz_title,
            description=quiz_description,
            code=quiz_code,
            status='draft'
        )
        
        db.session.add(quiz)
        db.session.flush()  # Get quiz ID
        
        # Process questions
        questions_added = 0
        for index, row in df.iterrows():
            if pd.isna(row['question']) or pd.isna(row['answer']):
                continue  # Skip empty rows
            
            question_text = str(row['question']).strip()
            answer_text = str(row['answer']).strip()
            points = int(row.get('points', 10))  # Default 10 points
            
            if question_text and answer_text:
                question = Question(
                    quiz_id=quiz.id,
                    question=question_text,
                    correct_answer=answer_text,
                    points=points
                )
                db.session.add(question)
                questions_added += 1
        
        if questions_added == 0:
            db.session.rollback()
            return jsonify({'error': 'No valid questions found in file'}), 400
        
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': f'Quiz created successfully with {questions_added} questions',
            'quiz': {
                'id': quiz.id,
                'title': quiz.title,
                'code': quiz.code,
                'questions_count': questions_added
            }
        })
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': f'Server error: {str(e)}'}), 500

@excel_bp.route('/template', methods=['GET'])
def download_template():
    """Download Excel template for quiz creation"""
    try:
        # Create sample data
        sample_data = {
            'question': [
                'Hva er hovedstaden i Norge?',
                'Hvilket år ble Norge selvstendig?',
                'Hva heter Norges lengste elv?'
            ],
            'answer': [
                'Oslo',
                '1905',
                'Glomma'
            ],
            'points': [10, 15, 10]
        }
        
        df = pd.DataFrame(sample_data)
        
        # Create Excel file in memory
        output = io.BytesIO()
        with pd.ExcelWriter(output, engine='openpyxl') as writer:
            df.to_excel(writer, index=False, sheet_name='Quiz Questions')
        
        output.seek(0)
        
        return output.getvalue(), 200, {
            'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            'Content-Disposition': 'attachment; filename=klink_quiz_template.xlsx'
        }
        
    except Exception as e:
        return jsonify({'error': f'Error creating template: {str(e)}'}), 500

