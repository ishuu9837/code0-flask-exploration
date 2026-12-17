"""Verify which Flask callbacks run for three before_request return values."""

from flask import Flask


def observe(value: str | None) -> tuple[int, bytes, list[str]]:
    """Use a fresh app for each request so callbacks cannot leak between cases."""
    app = Flask(__name__)
    events: list[str] = []

    @app.before_request
    def first():
        events.append("first")
        return value

    @app.before_request
    def later():
        events.append("later")

    @app.route("/")
    def view():
        events.append("view")
        return "view"

    @app.after_request
    def after(response):
        events.append("after")
        return response

    response = app.test_client().get("/")
    return response.status_code, response.data, events


def main() -> None:
    cases = [
        (None, b"view", ["first", "later", "view", "after"]),
        ("", b"", ["first", "after"]),
        ("hello", b"hello", ["first", "after"]),
    ]
    for value, body, events in cases:
        observed = observe(value)
        print(repr(value), *observed)
        expected = (200, body, events)
        if observed != expected:
            raise AssertionError(f"Hook returned {value!r}: expected {expected}, got {observed}")


if __name__ == "__main__":
    main()
