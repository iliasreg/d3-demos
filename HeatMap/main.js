fetch("https://raw.githubusercontent.com/freeCodeCamp/ProjectReferenceData/master/global-temperature.json")
.then(res => res.json())
.then(data => {

  // Data 
  //console.log(data);

  // Data mapping
  const dataSet = data["monthlyVariance"];


  console.log(dataSet);

  // Base temperature
  const BASE_TEMP = data["baseTemperature"];

  // Months array
  const Months = ["January", "February", "March", "April", "May", "June", "July", "August",
   "September", "October", "November", "December"];


  // Margin
	const margin = { top: 40, bottom: 40, left: 100, right: 100 };

	// Setting height and width
	const WIDTH = window.innerWidth - margin.right - margin.left;
	const HEIGHT = (window.innerHeight - 150 - margin.bottom - margin.top);


	// Creating the scales
	const xScale = d3.scaleLinear()
  .range([0, WIDTH])
	.domain([d3.min(dataSet.map(e => {return e.year})), d3.max(dataSet.map(e => {return e.year}))]);
	

  const yScale = d3.scaleBand()
	.domain(Months)
  .range([0, HEIGHT]);


  // Creating the axises
  const xAxis = d3.axisBottom(xScale).ticks(WIDTH < 600 ? 5 : 10).ticks(35);
  const yAxis = d3.axisLeft(yScale);


  var graph = d3.select(".graph")
	.attr("width", WIDTH + margin.left + margin.right)
	.attr("height", HEIGHT + margin.top + margin.bottom)
	.append("g")
	.attr("transform", "translate(" + margin.left + "," + margin.top + ")")
	.attr("class", "container");


	//adding X and Y axis
	graph.append("g")
	.attr("id", "x-axis")
	.attr("transform", "translate(0," + (HEIGHT) + ")")
	.call(xAxis)
	.append("text")
	.attr("x", WIDTH/2)
	.attr("y", 35)
	.attr("class", "xinfo")
	.attr("fill", "black")
	.style("text-anchor", "middle")
	.text("Years");



	graph.append("g")
	.attr("id", "y-axis")
	.call(yAxis)
	.append("text")
	.attr("transform", "rotate(-90)")
	.attr("x", -HEIGHT/2)
	.attr("y", -45)
	.attr("class", "yinfo")
	.attr("fill", "black")
	.style("text-anchor", "middle")
	.text("Months");


  // tooltip
  var tip = d3.select(".tooltip");
 


  var rects = graph.append("g")
  .attr("class", "map")
  .selectAll(".cell")
  .data(dataSet)
  .enter()
  .append("rect")
  .attr("class", "cell")
  .attr("y", d => {return yScale(Months[d.month-1])})
  .attr("x", d => {return xScale(d.year)})
  .attr("data-month", d => {return d.month})
  .attr("data-year", d => {return d.year})
  .attr("data-temp", d => {return BASE_TEMP+d.variance})
  .attr("transition", d => {return "translate(" + xScale(d.year) + "," + yScale(Months[d.month-1]) + ");"})
  .attr("height", yScale.step())
  .attr("width", Math.floor(WIDTH/(262)))
  .attr("fill", d => {
    if((BASE_TEMP+d.variance) < 3.9){
      return "rgb(69, 117, 180)";
    } else if((BASE_TEMP+d.variance) < 5.0){
      return "rgb(116, 173, 209)";
    } else if((BASE_TEMP+d.variance) < 6.1){
      return "rgb(171, 217, 233)";
    } else if((BASE_TEMP+d.variance) < 7.2){
      return "rgb(224, 243, 248)";
    } else if((BASE_TEMP+d.variance) < 8.3){
      return "rgb(255, 255, 191)";
    } else if((BASE_TEMP+d.variance) < 9.5){
      return "rgb(254, 224, 144)";
    } else if((BASE_TEMP+d.variance) < 10.6){
      return "rgb(253, 174, 97)";
    } else if((BASE_TEMP+d.variance) < 11.7){
      return "rgb(244, 109, 67)";
    } else{
      return "rgb(215, 48, 39)";
    }
    
  })
  .on("mouseover", (d,i) => {
    var mouseX = d3.event.pageX;
    var mouseY = d3.event.pageY;

    tip.attr("data-year", d.year);
    tip.transition()
    .duration(100)
    .style("opacity", 0.8)
    tip.html(d.year + " - " + Months[d.month-1] + "<br>"
    + (BASE_TEMP+d.variance).toFixed(2) + " °C<br>"
    + (d.variance).toFixed(2) + " °C")
    .style("left", (mouseX + 20) + "px")
    .style("top", (mouseY - 20) + "px");
  })
  .on("mouseout", d => {
    tip.transition()
    .duration(100)
    .style("opacity", 0)
  })


  const colorValues = [2.8,3.9,5.0,6.1,7.2,8.3,9.5,10.6,11.7,12.8];

  const BLOCK_WIDTH = 40;

  const legendScale = d3.scaleBand()
  .range([0, BLOCK_WIDTH*9])
  .domain(colorValues); 
  
  const legendAxis = d3.axisBottom(legendScale);


  const legend = d3.select(".legendHolder")
  .append("g")
  .attr("id", "legend")
  .attr("class", "legend");

  legend.append("g")
	.attr("id", "legend-axis")
  .attr("transform", "translate(0," + (BLOCK_WIDTH-8) + ")")
  .call(legendAxis)

  for(var i=0; i< 9; ++i){
    
    var color = "";
    
    if(i===0){
      color = "rgb(69, 117, 180)";
    } else if(i === 1){
      color = "rgb(116, 173, 209)";
    } else if(i === 2){
      color = "rgb(171, 217, 233)";
    } else if(i === 3){
      color = "rgb(224, 243, 248)";
    } else if(i === 4){
      color = "rgb(255, 255, 191)";
    } else if(i === 5){
      color = "rgb(254, 224, 144)";
    } else if(i === 6){
      color = "rgb(253, 174, 97)";
    } else if(i === 7){
      color = "rgb(244, 109, 67)";
    }  else {
      color = "rgb(215, 48, 39)";
    }

    legend.append("rect")
    .attr("transform", "translate(" + (i*BLOCK_WIDTH) + ",0)")
    .attr("y", 0)
    .attr("height", BLOCK_WIDTH-8)
    .attr("width", BLOCK_WIDTH)
    .attr("fill", color)
    .attr("stroke", "black")

  }


});