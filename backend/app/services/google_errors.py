import httpx


def extract_message(response: httpx.Response) -> str:
    try:
        data = response.json()
        message = data.get("error", {}).get("message", "")
        if message:
            return message.split("\n")[0][:300]
    except ValueError:
        pass
    return response.text[:300]
