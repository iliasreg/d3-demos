// defining margins
const margin = {  top: 20, right: 20, bottom: 20, left: 20}

// width and height
const WIDTH = 1300 - margin.left - margin.right;
const HEIGHT = 650 - margin.top - margin.bottom;
const LEGEND_HEIGHT = 100;

// selecting the svg element
const svg = d3.select('#treemap')
  .attr('viewBox', `${0} ${0} ${WIDTH} ${HEIGHT}`)
  .append('g');


// fetching movies dataset 
fetch("https://cdn.rawgit.com/freeCodeCamp/testable-projects-fcc/a80ce8f9/src/data/tree_map/movie-data.json")
.then(res => res.json())
.then(movieSales => {

  // color scale
  const color = d3.scaleOrdinal(d3.schemeCategory10);

  // reformating data for treemap
  const root = d3.hierarchy(movieSales).eachBefore(d => {
    d.data.id = (d.parent ? d.parent.data.id + '.' : '') + d.data.name;
  })
  .sum(d => d.value)
  .sort((a, b) => b.height - a.height || b.value - a.value);
  

  // defining the treemap
  const treemap = d3.treemap(root)
    .size([WIDTH, HEIGHT - LEGEND_HEIGHT])
    .paddingInner(1);


  // initiating the treemap
  treemap(root);

  // adding spaces for each genre
  const cell = svg.selectAll('g')
    .data(root.leaves())
    .enter()
    .append('g')
    .attr('transform', d => 'translate(' + d.x0 + ',' + d.y0 + ')');


  // tooltip
  const tooltip = d3.select('#tooltip');


  // adding rects
  cell.append('rect')
    .attr('id', d => d.data.id)
    .attr('class', 'tile')
    .attr('width', d => d.x1 - d.x0)
    .attr('height', d => d.y1 - d.y0)
    .attr('data-name', d => d.data.name)
    .attr('data-category', d => d.data.category)
    .attr('data-value', d => d.data.value)
    .attr('fill', d => color(d.data.category))

  .on('mouseover', d => {
    const mouseX = d.pageX;
    const mouseY = d.pageY;

    tooltip.attr('data-value', d.target["__data__"].data.value)
    .style('left', `${mouseX + 10}px`)
    .style('top', `${mouseY + 10}px`)
    .html(`Name: ${d.target["__data__"].data.name} <br>
    Category: ${d.target["__data__"].data.category} <br> 
    Value: ${d.target["__data__"].data.value}`)
    .style('opacity', 0.8) 
    .style('visibility', 'visible');
  })
    
  .on('mouseout', d => {
    tooltip.style('opacity', 0) 
    .style('visibility', 'hidden');
  });


  // adding movie titles
  cell.append('text')
    .attr('class', 'tile-text')
    .selectAll('tspan')
    .data(d => d.data.name.split(/(?=[A-Z][^A-Z])/g))
    .enter()
    .append('tspan')
    .attr('font-size', '9px')
    .attr('fill', 'black')
    .attr('x', 1.5)
    .attr('y', (d, i) => 10 * (i + 1))
    .text(d => d);


  // appending the legend
  const legend = svg.append('g')
    .attr('id', 'legend');

  // legend padding
  const legendPadding = {left: 300, top: 40};

  legend.append('rect')
    .attr('y', HEIGHT - LEGEND_HEIGHT)
    .attr('width', WIDTH)
    .attr('height', LEGEND_HEIGHT)
    .attr('fill', '#fff');

  legend.append('g').selectAll('rect')
    .attr('id', 'legend')
    .data(movieSales.children)
    .enter().append('rect')
    .attr('class', 'legend-item')
    .attr('y', HEIGHT - LEGEND_HEIGHT + legendPadding.top)
    .attr('x', (d, i) => legendPadding.left + 6 * i * 15)
    .attr('width', 15)
    .attr('height', 15)
    .attr('fill', d => color(d.name));

  legend.append('g').selectAll('text')
    .data(movieSales.children)
    .enter().append('text')
    .attr('font-size', '12px')
    .attr('fill', '#555')
    .attr('y', HEIGHT - LEGEND_HEIGHT + legendPadding.top + 11)
    .attr('x', (d, i) => legendPadding.left + 20 + 6 * i * 15)
    .text(d => d.name);

})

