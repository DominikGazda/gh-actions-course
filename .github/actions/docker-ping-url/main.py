import requests
import time
import os

def ping_url(url, delay, max_trials):
    numberOfTrials = 0

    while(max_trials > numberOfTrials):
        resp = requests.get(url, timeout=10)

        if(resp.status_code == 200):
            return True

        if(numberOfTrials == max_trials - 1):
            return False

        time.sleep(delay)
        numberOfTrials += 1

def run():
    url = os.environ["INPUT_URL"]
    delay = int(os.environ.get("INPUT_DELAY", "5"))
    max_trials = int(os.environ.get("INPUT_MAX_TRIALS", "3"))

    isOk = ping_url(url, delay, max_trials)

    with open(os.environ["GITHUB_OUTPUT"], "a", encoding="utf-8") as f:
        f.write(f"url-reachable={str(isOk).lower()}\n")

    if not isOk:
        raise Exception("Page not found")

if __name__ == "__main__":
    run()