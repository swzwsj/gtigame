/**
 * 记忆翻牌游戏的随机生成算法模块
 */

class GameGenerator {
    constructor() {
        // 游戏中使用的图案集合（使用assets文件夹中的图片）
        this.patterns = [
            'assets/pic001.jpg',
            'assets/pic002.jpg',
            'assets/pic003.jpg',
            'assets/pic004.jpg',
            'assets/pic005.jpg',
            'assets/pic006.jpg',
            'assets/pic007.jpg',
            'assets/pic008.jpg',
            'assets/pic009.jpg'
        ];
        
        // 消除关系映射（按照用户要求设置）
        this.matchMap = {
            'assets/pic001.jpg': 'assets/pic001.jpg',
            'assets/pic002.jpg': 'assets/pic002.jpg',
            'assets/pic003.jpg': 'assets/pic006.jpg', // 特殊关系：pic003与pic006对应
            'assets/pic004.jpg': 'assets/pic004.jpg',
            'assets/pic005.jpg': 'assets/pic005.jpg', // 与自身对应
            'assets/pic006.jpg': 'assets/pic003.jpg', // 特殊关系：pic006与pic003对应
            'assets/pic007.jpg': 'assets/pic007.jpg',
            'assets/pic008.jpg': 'assets/pic008.jpg',
            'assets/pic009.jpg': 'assets/pic009.jpg'
        };
    }

    /**
     /*
     * 生成多层网格结构的游戏数据
     * 注意：此方法已不再使用，因为游戏现在只有一个超大网格
     */
    // generateMultiLayerBoard(rows, cols, layers = 3) {
    //     // 方法已移除，游戏不再使用多层设计
    // }

    /**
     * 生成游戏板数据
     * @param {number} rows - 行数
     * @param {number} cols - 列数
     * @returns {Array} 二维数组，包含游戏板数据
     */
    generateGameBoard(rows, cols) {
        const totalTiles = rows * cols;
        
        // 创建图案池
        const patternPool = [];
        
        // 定义特殊图案对
        const specialPattern1 = 'assets/pic003.jpg';
        const specialPattern2 = 'assets/pic006.jpg';
        
        // 定义消除组（8组）
        const eliminationGroups = [
            { pattern1: specialPattern1, pattern2: specialPattern2, isSpecial: true }, // 特殊组
            { pattern1: 'assets/pic001.jpg', pattern2: 'assets/pic001.jpg', isSpecial: false },
            { pattern1: 'assets/pic002.jpg', pattern2: 'assets/pic002.jpg', isSpecial: false },
            { pattern1: 'assets/pic004.jpg', pattern2: 'assets/pic004.jpg', isSpecial: false },
            { pattern1: 'assets/pic005.jpg', pattern2: 'assets/pic005.jpg', isSpecial: false },
            { pattern1: 'assets/pic007.jpg', pattern2: 'assets/pic007.jpg', isSpecial: false },
            { pattern1: 'assets/pic008.jpg', pattern2: 'assets/pic008.jpg', isSpecial: false },
            { pattern1: 'assets/pic009.jpg', pattern2: 'assets/pic009.jpg', isSpecial: false }
        ];
        
        // 计算总对数
        const totalPairs = Math.floor(totalTiles / 2);
        
        // 为特殊组分配至少6对
        const specialMinPairs = 6;
        
        // 为其他7组随机分配剩余对数
        const remainingPairs = totalPairs - specialMinPairs;
        
        // 创建数组存储每组的对数
        const groupsPairs = eliminationGroups.map((group, index) => {
            if (index === 0) { // 特殊组
                return specialMinPairs;
            } else {
                return 0;
            }
        });
        
        // 随机分配剩余的对数给所有组（包括特殊组）
        let remainingRandomPairs = remainingPairs;
        while (remainingRandomPairs > 0) {
            // 随机选择一个组
            const randomGroupIndex = Math.floor(Math.random() * eliminationGroups.length);
            // 增加该组的对数
            groupsPairs[randomGroupIndex]++;
            remainingRandomPairs--;
        }
        
        // 根据每组的对数生成图案池
        for (let i = 0; i < eliminationGroups.length; i++) {
            const group = eliminationGroups[i];
            const pairs = groupsPairs[i];
            
            // 添加当前组的所有对到图案池
            for (let j = 0; j < pairs; j++) {
                patternPool.push(group.pattern1);
                patternPool.push(group.pattern2);
            }
        }
        
        // 打乱图案池
        const shuffledPatterns = this.shuffleArray(patternPool);
        
        // 创建游戏板数据
        const boardData = [];
        let patternIndex = 0;
        
        for (let i = 0; i < rows; i++) {
            const row = [];
            for (let j = 0; j < cols; j++) {
                row.push({
                    pattern: shuffledPatterns[patternIndex],
                    matched: false,
                    selected: false
                });
                patternIndex++;
            }
            boardData.push(row);
        }
        
        return boardData;
    }

    /**
     * 检查两个图案是否匹配（考虑特殊关系）
     * @param {string} pattern1 - 第一个图案
     * @param {string} pattern2 - 第二个图案
     * @returns {boolean} 是否匹配
     */
    checkMatch(pattern1, pattern2) {
        // 检查特殊关系匹配
        return this.matchMap[pattern1] === pattern2;
    }

    /**
     * 从图案库中选择随机图案
     * @param {number} count - 需要的图案数量
     * @returns {Array} 随机选择的图案数组
     */
    getRandomPatterns(count) {
        // 创建图案库的副本以避免修改原数组
        const patternsCopy = [...this.patterns];
        
        // 随机选择指定数量的图案
        const selected = [];
        for (let i = 0; i < count; i++) {
            const randomIndex = Math.floor(Math.random() * patternsCopy.length);
            selected.push(patternsCopy[randomIndex]);
            // 从副本中移除已选择的图案，确保不重复
            patternsCopy.splice(randomIndex, 1);
        }
        
        return selected;
    }

    /**
     * 打乱数组顺序（Fisher-Yates 洗牌算法）
     * @param {Array} array - 需要打乱的数组
     * @returns {Array} 打乱后的数组
     */
    shuffleArray(array) {
        const shuffled = [...array];
        for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }
        return shuffled;
    }
}