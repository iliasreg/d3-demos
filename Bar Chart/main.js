import * as d3 from "https://cdn.jsdelivr.net/npm/d3@7/+esm";

//Importing the dataset
fetch("https://raw.githubusercontent.com/freeCodeCamp/ProjectReferenceData/master/GDP-data.json")
.then(res => res.json())
.then(data => {
    

    const dataSet = data["data"].map(elem => {
        return {x: new Date(elem[0]), y: elem[1]};
    });


    //margin
    let margin = {top: 30, bottom: 30, left: 70, right:70};

    
    //dimensions
    const WIDTH =  window.innerWidth - margin.right - margin.left;
    const HEIGHT = (window.innerHeight - 140 - margin.bottom - margin.top);
 

    //creating the scales
    // Scale for y axis
    var yScale = d3.scaleLinear()
    .range([HEIGHT, 0]);

    // Scale for handling data of x-axis
    var x = d3.scaleBand()
    .range([0, WIDTH]);

    // Scale for x axis
    var xScale = d3.scaleTime()
    .range([0, WIDTH]);


    
    //X and Y axis

    if(WIDTH < 600)
    var ticks = 7; 
    else
    var ticks = 12;
    const xAxis = d3.axisBottom(xScale)
    .ticks(ticks);
    const yAxis = d3.axisLeft(yScale);
    


    // Setting Domain
    yScale.domain([0, d3.max(dataSet.map(e => {return e["y"];}))]);
    x.domain(dataSet.map(e => {return new Date(e["x"])}));
    xScale.domain([new Date(dataSet[0]["x"]), new Date(dataSet[dataSet.length - 1]["x"]) ]);



    //handling the svg
    const area = d3.select("#chart")
    .attr("width", WIDTH + margin.right + margin.left)
    .attr("height", HEIGHT + margin.bottom + margin.top)
    .append("g")
    .attr("transform", "translate(" + margin.left + "," + margin.top + ")");
    
    // Adding x-axis
    area.append("g")
    .attr("id", "x-axis")
    .attr("transform", "translate(0," + HEIGHT + ")")
    .call(xAxis);

    // adding y-axis
    area.append("g")
    .attr("id", "y-axis")
    .call(yAxis)
    .append("text")
    .attr("transform","rotate(-90)")
    .attr("y", "15")
    .attr("class", "yinfo")
    .text("Gross Domestic Product, USA")


    

    //tooltip
    var tip = d3.select(".tooltip");
    

    //Adding elements from dataset
    var bar = area.selectAll(".bar")
    .data(dataSet)
    .enter()
    .append("rect")
    .attr("class", "bar")
    .attr("transform", (d, i) => { return "translate(" + x(d.x) + ", 0)"; })
    .attr("y", d => {return yScale(d.y)})
    .attr("height", d =>{ return (HEIGHT - yScale(d.y));})
    .attr("width", x.step())
    .attr("data-date", d => d.x.getFullYear())
    .attr("data-gdp", d => d.y)
    .attr("fill", "blue")
    .on("mouseover", d => {
        const mouseX = d.pageX;
        const mouseY = d.pageY;
        const body = document.body;

        tip.attr('data-date', d["explicitOriginalTarget"]["__data__"]["x"].getFullYear())
        tip.transition()
        .duration(200)
        .style("opacity", 1)
        tip.html('<span class="gdp">' + d["explicitOriginalTarget"]["__data__"]["x"].getFullYear() + '<br/>$' + d["y"] + " Billion" + '</span>')
        .style("left", (((mouseX + body.clientWidth > body.clientWidth/2) ?  mouseX + 25 : mouseY - 170 )+ "px"))
        .style("top", mouseY + "px");    
    })
    .on("mouseout", d => {
        tip.transition()
        .duration(200)
        .style("opacity", 0);
    });

    const descriptionText = document.getElementById("description");
    descriptionText.innerHTML = data["description"];



});
