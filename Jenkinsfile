pipeline {
    agent any

    options {
        timestamps()
    }

    stages {
        stage('Checkout') {
            steps {
                checkout scm
                echo 'Code downloaded successfully!'
            }
        }

        stage('Build Frontend') {
            steps {
                sh 'docker build -t todo-frontend:jenkins-${BUILD_NUMBER} ./Appcode'
            }
        }

        stage('Build Backend') {
            steps {
                sh 'docker build -t todo-backend:jenkins-${BUILD_NUMBER} ./backend'
            }
        }

        stage('Verify Docker Images') {
            steps {
                sh 'docker images'
            }
        }
    }
}
