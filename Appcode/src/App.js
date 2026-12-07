
import React, { Component } from "react";
import "bootstrap/dist/css/bootstrap.css";
import Container from "react-bootstrap/Container";
import Row from "react-bootstrap/Row";
import Col from "react-bootstrap/Col";
import Button from "react-bootstrap/Button";
import InputGroup from "react-bootstrap/InputGroup";
import FormControl from "react-bootstrap/FormControl";
import ListGroup from "react-bootstrap/ListGroup";

const API_URL = "http://localhost:5000";

class App extends Component {
    constructor(props) {
        super(props);

        this.state = {
            userInput: "",
            list: [],
            loading: true,
            error: ""
        };
    }

    // Load tasks from DynamoDB through backend
    async componentDidMount() {
        try {
            const response = await fetch(`${API_URL}/tasks`);

            if (!response.ok) {
                throw new Error("Unable to load tasks");
            }

            const tasks = await response.json();

            this.setState({
                list: tasks,
                loading: false
            });
        } catch (error) {
            this.setState({
                error: error.message,
                loading: false
            });
        }
    }

    updateInput(value) {
        this.setState({ userInput: value });
    }

    // Add task
    async addItem() {
        const title = this.state.userInput.trim();

        if (!title) return;

        try {
            const response = await fetch(`${API_URL}/tasks`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ title })
            });

            if (!response.ok) {
                throw new Error("Unable to add task");
            }

            const newTask = await response.json();

            this.setState((prevState) => ({
                list: [...prevState.list, newTask],
                userInput: "",
                error: ""
            }));
        } catch (error) {
            this.setState({ error: error.message });
        }
    }

    // Delete task
    async deleteItem(id) {
        try {
            const response = await fetch(`${API_URL}/tasks/${id}`, {
                method: "DELETE"
            });

            if (!response.ok) {
                throw new Error("Unable to delete task");
            }

            this.setState((prevState) => ({
                list: prevState.list.filter((item) => item.id !== id),
                error: ""
            }));
        } catch (error) {
            this.setState({ error: error.message });
        }
    }

    // Edit task
    async editItem(item) {
        const editedTodo = prompt("Edit the todo:", item.title);

        if (editedTodo === null || !editedTodo.trim()) return;

        try {
            const response = await fetch(`${API_URL}/tasks/${item.id}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    title: editedTodo.trim(),
                    completed: item.completed
                })
            });

            if (!response.ok) {
                throw new Error("Unable to update task");
            }

            const updatedTask = await response.json();

            this.setState((prevState) => ({
                list: prevState.list.map((task) =>
                    task.id === item.id ? updatedTask : task
                ),
                error: ""
            }));
        } catch (error) {
            this.setState({ error: error.message });
        }
    }

    render() {
        return (
            <Container>
                <Row
                    style={{
                        display: "flex",
                        justifyContent: "center",
                        alignItems: "center",
                        fontSize: "3rem",
                        fontWeight: "bolder"
                    }}
                >
                    10WeeksofCloudOps - TODO LIST
                </Row>

                <hr />

                <Row>
                    <Col md={{ span: 5, offset: 4 }}>
                        <InputGroup className="mb-3">
                            <FormControl
                                placeholder="add item . . ."
                                size="lg"
                                value={this.state.userInput}
                                onChange={(item) =>
                                    this.updateInput(item.target.value)
                                }
                                onKeyDown={(event) => {
                                    if (event.key === "Enter") {
                                        this.addItem();
                                    }
                                }}
                            />

                            <Button
                                variant="dark"
                                onClick={() => this.addItem()}
                            >
                                ADD
                            </Button>
                        </InputGroup>
                    </Col>
                </Row>

                <Row>
                    <Col md={{ span: 5, offset: 4 }}>
                        {this.state.loading && <p>Loading tasks...</p>}

                        {this.state.error && (
                            <p className="text-danger">{this.state.error}</p>
                        )}

                        <ListGroup>
                            {this.state.list.map((item) => (
                                <ListGroup.Item
                                    key={item.id}
                                    variant="dark"
                                    style={{
                                        display: "flex",
                                        justifyContent: "space-between",
                                        alignItems: "center"
                                    }}
                                >
                                    <span>
                                        {item.title}
                                        {item.completed ? " ✓" : ""}
                                    </span>

                                    <span>
                                        <Button
                                            style={{ marginRight: "10px" }}
                                            variant="light"
                                            onClick={() =>
                                                this.deleteItem(item.id)
                                            }
                                        >
                                            Delete
                                        </Button>

                                        <Button
                                            variant="light"
                                            onClick={() =>
                                                this.editItem(item)
                                            }
                                        >
                                            Edit
                                        </Button>
                                    </span>
                                </ListGroup.Item>
                            ))}
                        </ListGroup>
                    </Col>
                </Row>
            </Container>
        );
    }
}

export default App;
