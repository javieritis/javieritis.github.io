// The question of the page: one answer, and the car comes out of the dark.
const question = document.querySelector(".question");
const answers = [...question.querySelectorAll("button")];
for (const answer of answers) {
    answer.addEventListener("click", () => {
        const right = "right" in answer.dataset;
        for (const other of answers) {
            other.disabled = true;
            if ("right" in other.dataset) other.className = "right";
        }
        if (!right) answer.className = "wrong";
        question.classList.add("answered");
        question.querySelector(".credit").hidden = false;
        question.querySelector(".ask").textContent = right ? question.dataset.right : question.dataset.wrong;
        document.querySelector(".play").textContent = question.dataset.again;
    });
}
