const main = d3.select(".main");

// title
main.append("h1")
.attr("id", "title")
.text("United States Educational Attainment");

// description
main.append("h3")
.attr("id", "description")
.text("Percentage of adults age 25 and older with a bachelor's degree or higher (2010-2014)");

// defining margins
const margin = {  top: 20, right: 20, bottom: 20, left: 20}

// width and height
const width = 800 - margin.left - margin.right;
const height = 400 - margin.top - margin.bottom;

// creating an svg for the map
const svgContainer = main.append("svg")
  .attr("viewBox", `0 0 ${width + margin.left + margin.right} ${height + margin.top + margin.bottom}`);

// creating a container inside the svg
const svgCanvas = svgContainer.append("g")
  .attr("transform", `translate(${margin.left}, ${margin.top})`);


// storing values in an object for easier access 
const legendValues = {
  percentage: [3, 12, 21, 30, 39, 48, 57, 66],
  color: ["#E5F5E0", "#C7E9C0", "#A1D99B", "#74C476", "#41AB5D", "#238B45", "#006D2C", "#00441B"],
  height: 10,
  width: 20
}

// creating the legend with the id
const legend = svgCanvas.append("g")
  .attr("id", "legend")
  .attr("transform", `translate(${width - legendValues.percentage.length * legendValues.width}, 0)`);


legend.selectAll("rect")
  .data(legendValues.percentage)
  .enter()
  .append("rect")
  .attr("width", legendValues.width)
  .attr("height", legendValues.height)
  .attr("x", (d, i) => i*legendValues.width)
  .attr("y", 0)
  .attr("stroke", "black")
  .attr("fill", (d, i) => legendValues.color[i]);
  
  legend.selectAll("text")
  .data(legendValues.percentage)
  .enter()
  .append("text")
  .attr("x", (d,i) => i*legendValues.width)
  .attr("y", legendValues.height*2)
  .style("font-size", "6px")
  .style("text-align", "end")
  .text((d) => `${d}%`);


// fetching and reformatting data 
fetch("https://cdn.freecodecamp.org/testable-projects-fcc/data/choropleth_map/for_user_education.json")
  .then((response) => response.json())
  .then((json) => mergeData(json));

// decided to use functions (mergeData() and draw()) instead of direct implementation
function mergeData(data) {

  fetch("https://cdn.freecodecamp.org/testable-projects-fcc/data/choropleth_map/counties.json")
    .then((response) => response.json())
    .then((json) => {

      for(var i = 0; i < data.length; i++) {
        const fips = data[i].fips;
        const geometries = json.objects.counties.geometries;

        for(var j = 0; j < geometries.length; j++) {

          const id = geometries[j].id;
          if(fips === id) {
            geometries[j] = Object.assign({}, geometries[j], data[i]);
            break;
          }
        }
      }
      return json;
    })

    .then((json) => draw(json));
}


function draw(data) {
  
  // using topoJson to simplify the representation of geometrical shapes
  const feature = topojson.feature(data, data.objects.counties);

  // defining the path 
  const path = d3.geoPath();  

  // defining the color scale
  const colorScale = d3.scaleQuantize()
  .range(legendValues.color)
  .domain([0, d3.max(data.objects.counties.geometries, (d) => d.bachelorsOrHigher)]);

  // defining the tooltip
  const tooltip = main.append("div")
  .attr("id", "tooltip")


  svgCanvas.selectAll("path")
    .data(feature.features)
    .enter()
    .append("path")

    
  // finally creating the shapes
  .on("mouseover", (d,i) => {
      const mouseX = d3.event.layerX;
      const mouseY = d3.event.layerY;

      tooltip.style("opacity", 1)
        .attr("data-education", data.objects.counties.geometries[i].bachelorsOrHigher)
        .style("left", `${mouseX + 20}px`)
        .style("top", `${mouseY - 15}px`);
      tooltip.html(`${data.objects.counties.geometries[i].area_name}, 
      ${data.objects.counties.geometries[i].state}
      ${data.objects.counties.geometries[i].bachelorsOrHigher}%`);
    })

  .on("mouseout", () => tooltip.style("opacity", 0))
    .attr("d", path)
    .attr("transform", `scale(0.82, 0.62)`)
    .attr("class", "county")
    .attr("data-fips", (d, i) => data.objects.counties.geometries[i].fips)
    .attr("data-education", (d, i) => data.objects.counties.geometries[i].bachelorsOrHigher)
    .attr("fill", (d, i) => colorScale(data.objects.counties.geometries[i].bachelorsOrHigher));
}