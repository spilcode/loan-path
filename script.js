const principalInput = document.getElementById("principalInput");
const rateInput = document.getElementById("rateInput");
const yearsInput = document.getElementById("yearsInput");
const calculateBtn = document.getElementById("calculateBtn");
const resetBtn = document.getElementById("resetBtn");
const loadBtn = document.getElementById("loadBtn");
const tableContainer = document.getElementById("table-container");
const canvas = document.getElementById("canvas");
const chart = document.getElementById("chart-container");
const h3 = document.querySelectorAll("h3");
document.addEventListener("DOMContentLoaded", function(){
    principalInput.value = "";
    rateInput.value = "";
    yearsInput.value = "";
})
function calculateLoan(principal, annualRate, years){
    let schedule = [];
    let numberOfPayments = Math.round(years * 12);
    let monthlyPayment;
    if(annualRate > 0){
        let monthlyRate = annualRate / 100 / 12;
        monthlyPayment = principal * (monthlyRate * (1 + monthlyRate) ** numberOfPayments) / ((1 + monthlyRate) ** numberOfPayments - 1);
    }
    else if(annualRate === 0){
        monthlyPayment = principal / numberOfPayments;
    }
    let remainingBalance = principal;
    let interestPayment;
    let principalPayment;
    let payment = {};
    for(let i = 1; i <= numberOfPayments; i++){
        interestPayment = (remainingBalance * annualRate) / (100 * 12);
        principalPayment = monthlyPayment - interestPayment;
        remainingBalance -= principalPayment;
        payment = {
            month: i,
            amount: +monthlyPayment.toFixed(2),
            interest: +interestPayment.toFixed(2),
            principal: +principalPayment.toFixed(2),
            balance: Math.abs(+remainingBalance.toFixed(2))
        };
        schedule.push(payment);
    }
    return schedule;
}
function buildTable(schedule, n){
    let tbody = document.getElementById("scheduleBody");
    tbody.innerHTML = "";
    for(let i = 0; i < n; i++){
        let tr = document.createElement("tr");
        let td1 = document.createElement("td");
        td1.textContent = `${schedule[i].month}`;
        let td2 = document.createElement("td");
        td2.textContent = `${schedule[i].amount}`;
        let td3 = document.createElement("td");
        td3.textContent = `${schedule[i].interest}`;
        let td4 = document.createElement("td");
        td4.textContent = `${schedule[i].principal}`;
        let td5 = document.createElement("td");
        td5.textContent = `${schedule[i].balance}`;
        tr.appendChild(td1);
        tr.appendChild(td2);
        tr.appendChild(td3);
        tr.appendChild(td4);
        tr.appendChild(td5);
        tbody.appendChild(tr);
    }
}
function drawChart(schedule){
    const tooltip = document.getElementById("tooltip");
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    const margin = {
        left: 80,
        right: 50,
        top: 40,
        bottom: 60
    }
    const grapWidth = canvas.width - margin.left - margin.right;
    const grapHeight = canvas.height - margin.top - margin.bottom;
    const data = schedule;
    const gaps = data.length - 1;
    const stepX = grapWidth / gaps;
    const points = [];
    const maxValue = data[0].balance + data[0].principal;
    const axisX = canvas.height - margin.bottom;
    const axisY = margin.left;
    const ticks = 5;
    const maxLabels = 12;
    const labelStep = Math.ceil(data.length / maxLabels);
    const month = [];
    for(let i = 0; i < data.length; i++){
        month.push(data[i].month);
    }
    ctx.beginPath();
    ctx.strokeStyle = "#ddd";
    ctx.lineWidth = 1;
    for (let i = 0; i <= ticks; i++){
        const y = margin.top + i * (grapHeight / ticks);
        ctx.moveTo(margin.left, y);
        ctx.lineTo(canvas.width - margin.right + 10, y)
    }
    for (let i = 0; i < data.length; i += labelStep){
        const x = margin.left + i * stepX;
        ctx.moveTo(x, margin.top - 10);
        ctx.lineTo(x, canvas.height - margin.bottom);
    }
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(margin.left, canvas.height - margin.bottom);
    ctx.lineTo(canvas.width - margin.right + 10, canvas.height - margin.bottom);
    ctx.moveTo(margin.left, margin.top - 10);
    ctx.lineTo(margin.left, canvas.height - margin.bottom);
    ctx.strokeStyle = "black";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.beginPath();
    ctx.font = "14px Arial";
    ctx.fillStyle = "black";
    if(data.length < 12){
        for(let i = 0; i < data.length; i++){
            ctx.textAlign = "center";
            const x = margin.left + i * stepX;
            ctx.moveTo(x, axisX );
            ctx.lineTo(x, axisX + 5);
            ctx.fillText(month[i], x, axisX + 25);
        }
    }
    else{
        for(let i = 0; i < data.length; i += labelStep){
            ctx.textAlign = "center";
            const x = margin.left + i * stepX;
            ctx.moveTo(x, axisX );
            ctx.lineTo(x, axisX + 5);
            ctx.fillText(month[i], x, axisX + 25);
        }
    }
    for(let i = 0; i <= ticks; i++){
        ctx.textAlign = "right";
        const y = margin.top + i * (grapHeight / ticks);
        const value = Math.round(maxValue - (maxValue / ticks) * i);
        ctx.moveTo(axisY, y);
        ctx.lineTo(axisY - 5, y);
        ctx.fillText(value, axisY - 15, y + 5)
    }
    ctx.strokeStyle = "black";
    ctx.lineWidth = 2;
    ctx.stroke();
    for(let i = 0; i < data.length; i++){
        const x = margin.left + i * stepX;
        const value = data[i].balance;
        const y = margin.top + grapHeight - (value / maxValue) * grapHeight;
        points.push({x, y});
    }
    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);
    for(let i = 1; i < points.length; i++){
        ctx.lineTo(points[i].x, points[i].y);
    }
    ctx.strokeStyle = "#3b82f6";
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.fillStyle = "#3b82f6";
    for(const point of points){
        ctx.beginPath();
        ctx.arc(point.x, point.y, 4, 0, Math.PI * 2);
        ctx.fill();
    }
    canvas.addEventListener("mousemove", function(e){
        const rect = canvas.getBoundingClientRect();
        const mouseX = e.clientX - rect.left;
        const mouseY = e.clientY - rect.top;
        let found = false;
        for(let i = 0; i < points.length; i++){
            const point = points[i];
            const distance = Math.sqrt((mouseX - point.x) ** 2 + (mouseY - point.y) ** 2);
            if(distance <= 6){
                tooltip.style.display = "block";
                tooltip.innerHTML = `
                    Month: ${month[i]}<br>
                    <strong>Balance: ${data[i].balance}</strong>
                `;
                let left = point.x - tooltip.offsetWidth / 2;
                let top = point.y - tooltip.offsetHeight - 12;
                tooltip.className = "";
                tooltip.classList.add("top");
                if(top < 0){
                    top = point.y + 12;
                    tooltip.className = "";
                    tooltip.classList.add("bottom");
                }
                if(left < 0){
                    left = point.x + 12;
                    top = point.y - tooltip.offsetHeight / 2;
                    tooltip.className = "";
                    tooltip.classList.add("right");
                }
                if(left + tooltip.offsetWidth > canvas.width){
                    left = point.x - tooltip.offsetWidth - 12;
                    top = point.y - tooltip.offsetHeight / 2;
                    tooltip.className = "";
                    tooltip.classList.add("left");
                }
                tooltip.style.left = left + "px";
                tooltip.style.top = top + "px";
                found = true;
                break;
            }
        if(!found){
            tooltip.style.display = "none"
        }
        }
    })
    canvas.addEventListener("mouseleave", function(){
        tooltip.style.display = "none"
    });
}
calculateBtn.addEventListener("click", function(){
    let loan = principalInput.value;
    let rate = rateInput.value;
    let years = yearsInput.value;
    if(loan === "" || rate === "" || years === "" ){
        document.getElementById("table-container").style.display = "none";
        chart.style.display = "none";
        for(title of h3){
            title.style.display = "none";
        }
    }
    else{
        if(+loan <= 0){
            alert("Please enter the correct loan amount.");
            return;
        }
        if(+years <= 0){
            alert("Please enter a valid duration.");
            return;
        }
        if(+rate < 0){
            alert("The interest rate cannot be negative.");
            return;
        }
        let data = calculateLoan(+loan, +rate, +years);
        buildTable(data, Math.round(years * 12));
        drawChart(data);
        resetBtn.style.display = "inline";
        loadBtn.style.display = "none";
        tableContainer.style.display = "block";
        chart.style.display = "block";
        for(title of h3){
            title.style.display = "block";
        };
        localStorage.setItem("data", JSON.stringify(data));
        localStorage.setItem("duration", years);
        localStorage.setItem("loan", loan);
        localStorage.setItem("rate", rate);
    }
})
resetBtn.addEventListener("click", function(){
    tableContainer.style.display = "none";
    chart.style.display = "none";
    for(title of h3){
        title.style.display = "none";
    }
    principalInput.value = "";
    rateInput.value = "";
    yearsInput.value = "";
    resetBtn.style.display = "none";
    loadBtn.style.display = "inline";
})
if(localStorage.length){
    loadBtn.style.display = "inline";
}
else{
    loadBtn.style.display = "none";
}
loadBtn.addEventListener("click", function(){
    let data = JSON.parse(localStorage.getItem("data"));
    let duration = localStorage.getItem("duration");
    let loan = localStorage.getItem("loan");
    let rate = localStorage.getItem("rate");
    principalInput.value = loan;
    rateInput.value = rate;
    yearsInput.value = duration;
    buildTable(data, Math.round(+duration * 12));
    drawChart(data);
    tableContainer.style.display = "block";
    chart.style.display = "block";
    loadBtn.style.display = "none";
    resetBtn.style.display = "inline";
})