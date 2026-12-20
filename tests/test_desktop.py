import desktop


def test_desktop_main_returns_error_after_showing_message(monkeypatch):
    error = RuntimeError("start failed")
    shown = []

    def fail():
        raise error

    monkeypatch.setattr(desktop, "main", fail)
    monkeypatch.setattr(desktop, "show_startup_error", shown.append)

    assert desktop.desktop_main() == 1
    assert shown == [error]
