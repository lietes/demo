const sha256 = require('crypto-js/sha256')
class Transaction{
    constructor(from,to,amount){
        this.from = from;
        this.to = to;
        this.amount = amount;
    }
}
class Block{
    constructor(transactions,previousHash){
        this.transactions= transactions
        this.previousHash = previousHash
        this.nonce =1
        this.timestamp = Date.now()
        this.hash = this.computeHash()
    }
    computeHash(){
        return sha256(JSON.stringify(this.transactions)+this.previousHash+this.nonce+this.timestamp).toString()
    }
    getAnswer(difficulty){
        let answer =''
        for(let i=0;i<difficulty;i++){
            answer +='0'
        }
        return answer
    }
    mine(difficulty){
        while(true){
            this.hash =this.computeHash()
            if(this.hash.substring(0,difficulty)!==this.getAnswer(difficulty)){
                this.nonce++
                this.hash=this.computeHash()
            }else{
                break
            }
        }
        console.log("挖矿结束",this.hash)

    }

 
}

class Chain{
    constructor(){
        this.Chain =[this.bigBang()] 
        this.minerReward = 50//额外的奖励 
        this.difficulty = 2
        this.transactionPool =[]//交易池
    }
  
    bigBang(){
        const genesisBlock = new Block('我是祖先区块','')
        return genesisBlock
    }
    getLatestBlock(){
        return this.Chain[this.Chain.length-1]
    }

    addBlockToChain(newBlock){
        newBlock.previousHash = this.getLatestBlock().hash
        newBlock.hash = newBlock.computeHash()
        //需要找到符合区块链难度的哈希值，也就是挖矿
        newBlock.mine(this.difficulty)
        this.Chain.push(newBlock)
    }
    addTransactionsToPool(transaction){
        this.transactionPool.push(transaction)
    }
    mineNewBlockToChain(minerRewardAddress){
        //发放奖励
        const minerRewardTransaction = new Transaction("",minerRewardAddress,this.minerReward)//凭空生成了50个比特币
        this.transactionPool.push(minerRewardTransaction)
        const block = new Block(this.transactionPool,this.getLatestBlock().hash)
        block.mine(this.difficulty)
        this.Chain.push(block)
        this.transactionPool = []

    }
    validateChain(){
        if(this.Chain.length===1){
            if(this.Chain[0].hash!==this.Chain[0].computeHash()){
                return false
            }
            return true
        }
        //从区块链的第二块开始
        for(let i=1;i<=this.Chain.length-1;i++){
            const validateblock =this.Chain[i]
            if (validateblock.hash!==validateblock.computeHash()){
                console.log("数据被篡改")
                return false
            }
            const previouBlock =this.Chain[i-1]
            if (validateblock.previousHash!==previouBlock.hash){
                console.log("前后区块断裂")
                return false
            }

        }
        return true
    }
}
const newChain = new Chain()
const t1=new Transaction("1","2",10)
const t2 = new Transaction("2","3",20)
newChain.addTransactionsToPool(t1)
newChain.addTransactionsToPool(t2)
newChain.mineNewBlockToChain("矿工的地址d")
console.log(newChain.Chain[1].transactions)