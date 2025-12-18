from flask import Flask, render_template, jsonify
import time
import random

app = Flask(__name__)

# =========================
# Traffic Controller (FIXED FSM)
# =========================
class TrafficController:
    def __init__(self):
        self.state = "NS_GREEN"
        self.timer = 8
        self.emergency = False

        # which direction should go GREEN after ALL_RED
        self.next_direction = "EW"

        # traffic queues
        self.ns_cars = 10
        self.ew_cars = 5

    # -------- Traffic Model --------
    def update_traffic(self):
        # arrivals
        self.ns_cars += random.randint(0, 2)
        self.ew_cars += random.randint(0, 2)

        # departures
        if self.state == "NS_GREEN":
            self.ns_cars = max(0, self.ns_cars - random.randint(1, 3))
        elif self.state == "EW_GREEN":
            self.ew_cars = max(0, self.ew_cars - random.randint(1, 3))

    # -------- FSM Logic (FIXED) --------
    def next_state(self):
        # Emergency overrides everything
        if self.emergency:
            self.state = "ALL_RED"
            self.timer = 999
            return

        if self.state == "NS_GREEN":
            self.state = "NS_YELLOW"

        elif self.state == "NS_YELLOW":
            self.next_direction = "EW"
            self.state = "ALL_RED"

        elif self.state == "EW_GREEN":
            self.state = "EW_YELLOW"

        elif self.state == "EW_YELLOW":
            self.next_direction = "NS"
            self.state = "ALL_RED"

        elif self.state == "ALL_RED":
            if self.next_direction == "NS":
                self.state = "NS_GREEN"
            else:
                self.state = "EW_GREEN"

    # -------- Timing --------
    def set_timer(self):
        if self.state == "NS_GREEN":
            self.timer = 10 if self.ns_cars > 12 else 6
        elif self.state == "EW_GREEN":
            self.timer = 10 if self.ew_cars > 12 else 6
        elif "YELLOW" in self.state:
            self.timer = 3
        else:  # ALL_RED
            self.timer = 2

    # -------- Tick --------
    def tick(self):
        self.update_traffic()
        self.timer -= 1

        if self.timer <= 0:
            self.next_state()
            self.set_timer()


# =========================
# Controller Instance
# =========================
controller = TrafficController()
controller.set_timer()
last_tick = time.time()

# =========================
# Routes
# =========================
@app.route("/")
def index():
    return render_template("index.html")

@app.route("/state")
def state():
    global last_tick

    now = time.time()
    elapsed = int(now - last_tick)

    # advance FSM by real elapsed time
    for _ in range(elapsed):
        controller.tick()

    if elapsed > 0:
        last_tick = now

    return jsonify({
        "state": controller.state,
        "timer": controller.timer,
        "ns_cars": controller.ns_cars,
        "ew_cars": controller.ew_cars
    })

@app.route("/emergency")
def emergency():
    controller.emergency = True
    return jsonify({"status": "EMERGENCY_ON"})

@app.route("/resume")
def resume():
    controller.emergency = False
    controller.state = "ALL_RED"
    controller.timer = 2
    return jsonify({"status": "RESUMED"})


# =========================
# Run
# =========================
if __name__ == "__main__":
    app.run(debug=True)
