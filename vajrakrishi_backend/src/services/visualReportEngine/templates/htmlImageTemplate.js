const renderHeader = require("./image/header");
const renderFarmerCard = require("./image/farmerCard");
const renderRiskCard = require("./image/riskCard");
const renderRow = require("./image/layout/row");
const renderWeatherCard = require("./image/weatherCard");
const renderPriorityCard = require("./image/priorityCard");
const renderActionCard = require("./image/actionCard");
const renderPestCard = require("./image/pestCard");
const renderDiseaseCard = require("./image/diseaseCard");



function renderImageTemplate(viewModel, fieldMapSvg) {

    return `
<!DOCTYPE html>

<html lang="te">

<head>

<meta charset="UTF-8">

<title>వజ్రకవచ్</title>

<style>

*{
    margin:0;
    padding:0;
    box-sizing:border-box;
}

body{

    width:1080px;
    height:1350px;

    background:#edf6ed;

    font-family:Arial,sans-serif;

    padding:40px;

}

.container{

    width:100%;

    height:100%;

    background:white;

    border-radius:24px;

    overflow:hidden;

}
.row{

    display:flex;

    gap:30px;

    margin:30px;

}

.row > *{

    flex:1;

}

.card{

    background:white;

    border-radius:18px;

    padding:28px;

    box-shadow:0 6px 16px rgba(0,0,0,.08);

}
.header{

    height:140px;

    background:#1b5e20;

    color:white;

    display:flex;

    align-items:center;

    justify-content:space-between;

    padding:30px 40px;

}

.logo{

    font-size:54px;

}

.title h1{

    font-size:42px;

    margin-bottom:8px;

}

.title p{

    font-size:22px;

    opacity:.9;

}

.date{

    font-size:22px;

}

.farmer-card{

    margin:30px;

    display:grid;

    grid-template-columns:1fr 1fr;

    gap:25px;


}

.card-item{

    display:flex;

    flex-direction:column;

}

.label{

    font-size:20px;

    color:#666;

    margin-bottom:8px;

}

.value{

    font-size:30px;

    font-weight:700;

    color:#1b5e20;

}

.risk-card{

    margin:0 30px 30px;

    

    border-left:10px solid #2e7d32;

    

    padding:28px;

    

}

.risk-title{

    font-size:22px;

    color:#666;

    margin-bottom:12px;

}

.risk-level{

    font-size:42px;

    font-weight:bold;

    color:#2e7d32;

}

.risk-score{

    margin-top:10px;

    font-size:24px;

    color:#555;

}

.weather-card{

    display:flex;

    flex-direction:column;

    justify-content:center;

}

.weather-title{

    font-size:22px;

    color:#666;

    margin-bottom:20px;

}

.weather-item{

    font-size:28px;

    font-weight:600;

    color:#1b5e20;

    margin-bottom:18px;

}

.priority-card{

    margin:0 30px 30px;

}

.priority-title{

    font-size:26px;

    font-weight:700;

    color:#1b5e20;

    margin-bottom:18px;

}

.priority-text{

    font-size:30px;

    line-height:1.6;

    color:#333;

    border-left:8px solid #f9a825;

}

.action-card{

    margin:0 30px 30px;

    border-left:8px solid #2e7d32;

}

.action-title{

    font-size:26px;

    font-weight:700;

    color:#1b5e20;

    margin-bottom:18px;

}

.action-text{

    font-size:30px;

    line-height:1.6;

    color:#333;

}

.pest-card{

    border-left:8px solid #d84315;

}

.disease-card{

    border-left:8px solid #7b1fa2;

}

.pest-title,
.disease-title{

    font-size:24px;

    font-weight:700;

    color:#444;

    margin-bottom:18px;

}

.pest-name,
.disease-name{

    font-size:30px;

    line-height:1.5;

    color:#222;

}
</style>

</head>

<body>

<div class="container">

${renderHeader(viewModel)}
${renderFarmerCard(viewModel)}
${renderRow(
    renderRiskCard(viewModel) +
    renderWeatherCard(viewModel)
)}
${renderPriorityCard(viewModel)}
${renderActionCard(viewModel)}
${renderRow(
    renderPestCard(viewModel) +
    renderDiseaseCard(viewModel)
)}


</div>

</body>

</html>

`;
}

module.exports = renderImageTemplate;