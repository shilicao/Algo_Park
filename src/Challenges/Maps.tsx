import "./Quest.css";
import { useState} from "react";

type MapNodes = {id:string; x: number; y:number};
type MapEdges = {from: string; to: string; weight: number};

function createGraph (size: number): {
  nodes:MapNodes[];
  edges:MapEdges[];
}{
  //arrange nodes in a graph. will use circle as the base shape.
  const nodes = Array.from({length:size}, (_,index)=>{
    const angle = (index/size) * Math.PI*2-Math.PI / (2);
    return {
      id: String.fromCharCode(65+index),
      x:50 + Math.cos(angle) * 36,
      y:50 + Math.sin(angle) * 36,
    };
  });

  const edges:MapEdges[] =[];
  const weight = () => Math.floor(Math.random()*9) + 1;
  //connect them so no node is isolated.
  for (let index = 1; index < nodes.length; index++)
  {
    edges.push({from:nodes[index-1].id,to:nodes[index].id, weight:weight(),});
  }
  //alternative routes.
  for (let from = 0; from < nodes.length; from++)
  {
    for (let to = from + 2; to < nodes.length; to++)
    {
      if (Math.random()<0.25)
      {
        edges.push({from:nodes[from].id, to:nodes[to].id, weight:weight(),});
      }
    }
  }
  return {nodes, edges};
}
export default function Map(){

}