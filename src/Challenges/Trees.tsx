import "./Quest.css";
import { useState } from "react";

//define a tree node
type TreeNode = {
    id: string;
    value: number;
    left:string | null;
    right: string | null;
};

//create a tree and randomized their values
function CreateTreeNode(size: number = 7): TreeNode[]{
    const nodes = new Set<number>();
    while (nodes.size < size)
    {
        nodes.add(Math.floor(Math.random()*100) + 1);
    }

    const num = [...nodes];
    const ids = Array.from({length : size},  (_, index)=>`node-${index}`);
    return ids.map((id, index) =>({
        id,
        value: num[index],
        left:ids[index * 2 + 1]??null,
        right: ids[index * 2 + 2]?? null,
    }));//create node for each id. 
}

//only implement in order traversal at the moment.left->root->right. 
function InOrderTraversal(nodes:TreeNode[]):string[]{
    const NODES = new Map(nodes.map((node => [node.id, node])));
    const pattern:string[] = [];
    const visit = (id:string | null):void => {
        if (id === null)
        {
            return;//empty node
        }
        const currNode = NODES.get(id);
        if (!currNode) 
        {
            return;
        }
        visit(currNode.left);
        pattern.push(currNode.id);
        visit(currNode.right);
    };
    visit("node-0");//root
    return pattern;
}

export default function Trees() {
    //Becomes active when the challenge opens.
    const[nodes] = useState<TreeNode[]>(()=>CreateTreeNode());
    const correctTraversal = InOrderTraversal(nodes);

    return(
        <section className = "guest-page">
            <header className = "quest-heading">
                <p>Ancient Treeway · Inorder traversal</p>
                <h1>The Inorder Trail</h1>
            </header>
            <section className = "quest-section">
                <h2>Visit all {correctTraversal.length}</h2>
                <p>Correct Sequenece: left → root → right</p>
            </section>
        </section>
    );
}