/**
/*
 * GTI消消乐游戏的主逻辑模块
 */

class MatchingGame {
    constructor() {
        // 获取DOM元素
        this.gameBoard = document.querySelector('.game-board');
        this.scoreElement = document.getElementById('score');
        this.movesElement = document.getElementById('moves'); // 步数显示
        this.timerElement = document.getElementById('timer'); // 计时器显示
        this.progressBarElement = document.getElementById('progress-bar'); // 进度条
        this.restartButton = document.getElementById('restart-btn');
        this.winModal = document.getElementById('win-modal');
        this.finalScoreElement = document.getElementById('final-score');
        this.finalMovesElement = document.getElementById('final-moves'); // 最终步数显示
        this.playAgainButton = document.getElementById('play-again-btn');
        this.imageStatisticsContainer = document.getElementById('image-statistics'); // 图片统计容器
        
        // 游戏状态
        this.boardData = null; // 游戏板数据
        this.selectedTiles = []; // 已选中的格子
        this.matchedPairs = 0; // 已匹配的对数
        this.totalPairs = 0; // 总对数
        this.score = 0; // 得分
        this.moves = 0; // 步数
        this.gameActive = false;
        this.isProcessing = false; // 防止快速连续点击
        this.eliminationGroups = null; // 消除组配置
        this.eliminationStats = {}; // 消除统计数据
        this.easterEggTriggered = false; // 彩蛋是否已触发
        
        // 计时器相关
        this.timerInterval = null;
        this.remainingTime = 3 * 60; // 3分钟，以秒为单位
        this.totalTime = 3 * 60; // 总时间，以秒为单位
        
        // 创建游戏生成器实例
        this.generator = new GameGenerator();
        
        // 初始化消除组配置
        this.initEliminationGroups();
        
        // 设置事件监听器
        this.setupEventListeners();
        
        // 初始化游戏
        this.initGame();
    }
    
    /**
     * 初始化消除组配置
     */
    initEliminationGroups() {
        this.eliminationGroups = [
            { id: 'group1', name: '龙麦CP', pattern1: 'assets/pic003.jpg', pattern2: 'assets/pic006.jpg', isSpecial: true },
            { id: 'group2', name: '露娜', pattern1: 'assets/pic001.jpg', pattern2: 'assets/pic001.jpg', isSpecial: false },
            { id: 'group3', name: '老黑', pattern1: 'assets/pic002.jpg', pattern2: 'assets/pic002.jpg', isSpecial: false },
            { id: 'group4', name: '鸟噜噜', pattern1: 'assets/pic004.jpg', pattern2: 'assets/pic004.jpg', isSpecial: false },
            { id: 'group5', name: '蜂医', pattern1: 'assets/pic005.jpg', pattern2: 'assets/pic005.jpg', isSpecial: false },
            { id: 'group6', name: '盾哥', pattern1: 'assets/pic007.jpg', pattern2: 'assets/pic007.jpg', isSpecial: false },
            { id: 'group7', name: '花来士', pattern1: 'assets/pic008.jpg', pattern2: 'assets/pic008.jpg', isSpecial: false },
            { id: 'group8', name: '老板', pattern1: 'assets/pic009.jpg', pattern2: 'assets/pic009.jpg', isSpecial: false }
        ];
        
        // 初始化消除统计
        this.resetEliminationStats();
    }
    
    /**
     * 重置消除统计
     */
    resetEliminationStats() {
        this.eliminationStats = {};
        this.eliminationGroups.forEach(group => {
            this.eliminationStats[group.id] = { count: 0, total: 0 };
        });
    }

    /**
     * 初始化游戏
     */
    initGame() {
        // 重置游戏状态
        this.score = 0;
        this.moves = 0;
        this.selectedTiles = [];
        this.matchedPairs = 0;
        this.isProcessing = false;
        
        // 重置消除统计
        this.resetEliminationStats();
        
        // 重置彩蛋触发状态
        this.easterEggTriggered = false;
        
        // 重置计时器
        this.resetTimer();
        
        // 根据屏幕大小确定游戏板尺寸
        const boardSize = this.getBoardSize();
        
        // 生成游戏板数据
        this.boardData = this.generator.generateGameBoard(boardSize.rows, boardSize.cols);
        
        // 计算总对数
        this.calculateTotalPairs();
        
        // 统计每组的总数量
        this.calculateGroupsTotal();
        
        // 更新分数显示
        this.updateScoreDisplay();
        
        // 设置游戏为激活状态
        this.gameActive = true;
        
        // 渲染游戏板（默认显示所有内容）
        this.renderGameBoard();
        
        // 计算并显示消除统计
        this.updateEliminationStatistics();
        
        // 开始计时器
        this.startTimer();
    }
    
    /**
     * 重置计时器
     */
    resetTimer() {
        // 清除之前的计时器
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
            this.timerInterval = null;
        }
        
        // 重置剩余时间
        this.remainingTime = this.totalTime;
        
        // 更新计时器显示
        this.updateTimerDisplay();
        
        // 重置进度条
        this.updateProgressBar(0);
    }
    
    /**
     * 开始计时器
     */
    startTimer() {
        // 清除之前的计时器（如果存在）
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
        }
        
        // 设置新的计时器，每秒更新一次
        this.timerInterval = setInterval(() => {
            if (this.remainingTime > 0 && this.gameActive) {
                this.remainingTime--;
                this.updateTimerDisplay();
                
                // 计算已用时间百分比，并更新进度条
                const elapsedTimePercentage = ((this.totalTime - this.remainingTime) / this.totalTime) * 100;
                this.updateProgressBar(elapsedTimePercentage);
            } else {
                // 时间到，结束游戏
                this.endGame(false);
            }
        }, 1000);
    }
    
    /**
     * 更新计时器显示
     */
    updateTimerDisplay() {
        const minutes = Math.floor(this.remainingTime / 60);
        const seconds = this.remainingTime % 60;
        const formattedTime = `${minutes}:${seconds.toString().padStart(2, '0')}`;
        this.timerElement.textContent = `剩余时间: ${formattedTime}`;
        
        // 当剩余时间少于30秒时，添加警告样式
        if (this.remainingTime <= 30) {
            this.timerElement.style.color = '#ff4444';
            this.timerElement.style.animation = 'pulse 0.5s infinite';
        } else {
            this.timerElement.style.color = '#ff6b6b';
            this.timerElement.style.animation = 'pulse 2s infinite';
        }
    }
    
    /**
     * 更新进度条
     */
    updateProgressBar(percentage) {
        // 确保百分比在0-100之间
        const clampedPercentage = Math.min(100, Math.max(0, percentage));
        this.progressBarElement.style.width = `${clampedPercentage}%`;
        
        // 当进度接近完成时，改变进度条颜色
        if (clampedPercentage > 80) {
            this.progressBarElement.style.background = 'linear-gradient(90deg, #ff4444 0%, #ff6b6b 100%)';
        } else if (clampedPercentage > 50) {
            this.progressBarElement.style.background = 'linear-gradient(90deg, #ff9800 0%, #ffc107 100%)';
        } else {
            this.progressBarElement.style.background = 'linear-gradient(90deg, #4caf50 0%, #8bc34a 100%)';
        }
    }
    
    /**
     * 计算每组的总数量
     */
    calculateGroupsTotal() {
        const patternCounts = {};
        
        // 统计每种图案的总数量
        for (let row = 0; row < this.boardData.length; row++) {
            for (let col = 0; col < this.boardData[row].length; col++) {
                const pattern = this.boardData[row][col].pattern;
                if (pattern) {
                    if (!patternCounts[pattern]) {
                        patternCounts[pattern] = 0;
                    }
                    patternCounts[pattern]++;
                }
            }
        }
        
        // 计算每组的总对数（除以2）
        this.eliminationGroups.forEach(group => {
            if (group.pattern1 === group.pattern2) {
                // 相同图案的组
                this.eliminationStats[group.id].total = Math.floor((patternCounts[group.pattern1] || 0) / 2);
            } else {
                // 不同图案的组（特殊组）
                const count1 = patternCounts[group.pattern1] || 0;
                const count2 = patternCounts[group.pattern2] || 0;
                this.eliminationStats[group.id].total = Math.min(count1, count2);
            }
        });
    }
    
    /**
     * 根据图案找到对应的组
     */
    findGroupByPatterns(pattern1, pattern2) {
        return this.eliminationGroups.find(group => {
            return (group.pattern1 === pattern1 && group.pattern2 === pattern2) || 
                   (group.pattern1 === pattern2 && group.pattern2 === pattern1);
        });
    }
    
    /**
     * 计算并显示消除统计
     */
    updateEliminationStatistics() {
        if (!this.imageStatisticsContainer || !this.eliminationGroups) return;
        
        // 清空统计容器
        this.imageStatisticsContainer.innerHTML = '';
        
        // 创建统计项数组并按消除数降序排序
        const statsItems = this.eliminationGroups.map(group => {
            const stats = this.eliminationStats[group.id];
            return {
                group,
                count: stats.count,
                total: stats.total
            };
        }).sort((a, b) => b.count - a.count);
        
        // 检查是否所有鸟噜噜组都已消除（彩蛋机制）
        const birdGroup = this.eliminationStats['group4'];
        if (birdGroup && birdGroup.count > 0 && birdGroup.count === birdGroup.total && !this.easterEggTriggered) {
            this.showEasterEgg();
            this.easterEggTriggered = true;
        }
        
        // 创建并添加统计项
        statsItems.forEach(item => {
            const group = item.group;
            const statsItem = document.createElement('div');
            statsItem.classList.add('statistics-item');
            
            // 为特殊组添加特殊样式
            if (group.isSpecial) {
                statsItem.classList.add('special-group');
            }
            
            // 添加组名
            const nameSpan = document.createElement('span');
            nameSpan.textContent = group.name;
            nameSpan.classList.add('group-name');
            statsItem.appendChild(nameSpan);
            
            // 对于不同图案的组，显示两个图片
            if (group.pattern1 !== group.pattern2) {
                const imgContainer = document.createElement('div');
                imgContainer.classList.add('group-images');
                
                // 添加第一张图片
                const img1 = document.createElement('img');
                img1.src = group.pattern1;
                img1.alt = group.pattern1;
                imgContainer.appendChild(img1);
                
                // 添加连接符
                const connector = document.createElement('span');
                connector.textContent = '⇨';
                connector.classList.add('connector');
                imgContainer.appendChild(connector);
                
                // 添加第二张图片
                const img2 = document.createElement('img');
                img2.src = group.pattern2;
                img2.alt = group.pattern2;
                imgContainer.appendChild(img2);
                
                statsItem.appendChild(imgContainer);
            } else {
                // 对于相同图案的组，显示一个图片
                const img = document.createElement('img');
                img.src = group.pattern1;
                img.alt = group.pattern1;
                statsItem.appendChild(img);
            }
            
            // 为鸟噜噜组添加"正义使者"标记
            if (group.id === 'group4' && this.easterEggTriggered) {
                const justiceLabel = document.createElement('span');
                justiceLabel.textContent = '正义使者';
                justiceLabel.style.color = 'red';
                justiceLabel.style.marginLeft = '8px';
                justiceLabel.style.fontWeight = 'bold';
                justiceLabel.style.fontSize = '0.9em';
                statsItem.appendChild(justiceLabel);
            }
            
            // 添加消除数量/总数量
            const countSpan = document.createElement('span');
            countSpan.textContent = `${item.count}/${item.total}`;
            countSpan.classList.add('group-count');
            
            // 为特殊组的计数添加特殊颜色
            if (group.isSpecial) {
                countSpan.style.color = '#ff6b6b';
            }
            
            statsItem.appendChild(countSpan);
            this.imageStatisticsContainer.appendChild(statsItem);
        });
    }
    
    /**
     * 计算总对数
     */
    calculateTotalPairs() {
        let totalImages = 0;
        
        for (let row = 0; row < this.boardData.length; row++) {
            for (let col = 0; col < this.boardData[row].length; col++) {
                if (this.boardData[row][col].pattern) {
                    totalImages++;
                }
            }
        }
        
        // 因为每个图案需要配对，所以总对数是总图片数的一半
        this.totalPairs = Math.ceil(totalImages / 2);
    }

    /**
     * 根据屏幕大小确定游戏板尺寸
     */
    getBoardSize() {
        // 固定为8x8的网格
        return { rows: 8, cols: 8 };
    }

    /**
     * 渲染游戏板
     */
    renderGameBoard() {
        // 清空游戏板
        this.gameBoard.innerHTML = '';
        
        // 设置网格列数
        const cols = this.boardData[0].length;
        this.gameBoard.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;
        
        // 创建游戏格子
        for (let row = 0; row < this.boardData.length; row++) {
            for (let col = 0; col < this.boardData[row].length; col++) {
                const tileData = this.boardData[row][col];
                
                // 创建格子元素
                const tile = document.createElement('div');
                tile.classList.add('tile');
                
                // 设置格子数据属性，用于后续查找
                tile.dataset.row = row;
                tile.dataset.col = col;
                
                // 清空格子内容
                tile.innerHTML = '';
                
                // 如果格子已匹配，添加匹配样式并让它消失
                if (tileData.matched) {
                    tile.classList.add('matched');
                    // 匹配成功的格子设置为透明并隐藏内容
                    tile.style.opacity = '0';
                    tile.style.visibility = 'hidden';
                    tile.style.pointerEvents = 'none';
                } else {
                    // 如果格子已选中，添加选中样式
                    if (tileData.selected) {
                        tile.classList.add('selected');
                    }
                    
                    // 显示图片（默认展示所有内容）
                    if (tileData.pattern) {
                        const img = document.createElement('img');
                        img.src = tileData.pattern;
                        img.alt = 'Image';
                        img.style.width = '100%';
                        img.style.height = '100%';
                        tile.appendChild(img);
                    }
                    
                    // 如果游戏激活且格子有图片，添加点击事件
                    if (this.gameActive && tileData.pattern) {
                        tile.addEventListener('click', () => this.handleTileClick(row, col));
                    }
                }
                
                // 添加到游戏板
                this.gameBoard.appendChild(tile);
            }
        }
        
        // 更新游戏标题
        document.querySelector('.game-header h1').textContent = '三角洲七夕计划';
    }

    /**
     * 处理格子点击事件
     */
    handleTileClick(row, col) {
        // 增加步数
        this.moves++;
        this.updateScoreDisplay();
        // 如果游戏未激活或正在处理中，不处理点击
        if (!this.gameActive || this.isProcessing) return;
        
        // 获取被点击的格子数据
        const clickedTile = this.boardData[row][col];
        
        // 如果格子已匹配，不处理点击
        if (clickedTile.matched) return;
        
        // 如果格子已被选中，取消选中
        if (clickedTile.selected) {
            clickedTile.selected = false;
            // 从已选中列表中移除
            this.selectedTiles = this.selectedTiles.filter(tile => !(tile.row === row && tile.col === col));
            this.renderGameBoard();
            return;
        }
        
        // 如果已经选中了两个格子，不处理点击
        if (this.selectedTiles.length >= 2) return;
        
        // 选中格子
        this.selectTile(row, col);
    }

    /**
     * 选中格子
     */
    selectTile(row, col) {
        // 将格子标记为已选中
        this.boardData[row][col].selected = true;
        
        // 将格子添加到已选中列表
        this.selectedTiles.push({row, col});
        
        // 重新渲染游戏板
        this.renderGameBoard();
        
        // 如果已经选中了两个格子，检查是否匹配
        if (this.selectedTiles.length === 2) {
            this.checkMatch();
        }
    }

    /**
     * 检查两个已选中的格子是否匹配
     */
    checkMatch() {
        // 设置处理中状态，防止快速连续点击
        this.isProcessing = true;
        
        // 获取两个已选中格子的位置和数据
        const [firstTile, secondTile] = this.selectedTiles;
        const firstTileData = this.boardData[firstTile.row][firstTile.col];
        const secondTileData = this.boardData[secondTile.row][secondTile.col];
        
        // 检查图案是否匹配（考虑特殊关系）
        if (this.generator.checkMatch(firstTileData.pattern, secondTileData.pattern)) {
            // 图案匹配，标记为已匹配
            firstTileData.matched = true;
            secondTileData.matched = true;
            
            // 取消选中状态
            firstTileData.selected = false;
            secondTileData.selected = false;
            
            // 增加已匹配对数
            this.matchedPairs++;
            
            // 更新对应组的消除统计
            const matchedGroup = this.findGroupByPatterns(firstTileData.pattern, secondTileData.pattern);
            if (matchedGroup) {
                this.eliminationStats[matchedGroup.id].count++;
            }
            
            // 增加分数
            this.score += 10;
            
            // 更新分数显示
            this.updateScoreDisplay();
            
            // 清空已选中列表
            this.selectedTiles = [];
            
            // 检查游戏是否完成
            this.checkGameComplete();
            
            // 重新渲染游戏板，让匹配的格子消失
            this.renderGameBoard();
            
            // 更新消除统计显示
            this.updateEliminationStatistics();
        } else {
            // 图案不匹配，标记为错误选中效果
            this.showErrorSelection();
            
            // 延迟后取消选中
            setTimeout(() => {
                // 取消选中状态
                firstTileData.selected = false;
                secondTileData.selected = false;
                
                // 移除错误样式
                const firstTileElement = document.querySelector(`.tile[data-row="${firstTile.row}"][data-col="${firstTile.col}"]`);
                const secondTileElement = document.querySelector(`.tile[data-row="${secondTile.row}"][data-col="${secondTile.col}"]`);
                if (firstTileElement) firstTileElement.classList.remove('wrong-selection');
                if (secondTileElement) secondTileElement.classList.remove('wrong-selection');
                
                // 清空已选中列表
                this.selectedTiles = [];
                
                // 重新渲染游戏板
                this.renderGameBoard();
            }, 1000);
        }
        
        // 重置处理中状态
        setTimeout(() => {
            this.isProcessing = false;
        }, 1000);
    }
    
    /**
     * 显示错误选中效果
     */
    showErrorSelection() {
        // 获取两个已选中格子的DOM元素
        const [firstTile, secondTile] = this.selectedTiles;
        const firstTileElement = document.querySelector(`.tile[data-row="${firstTile.row}"][data-col="${firstTile.col}"]`);
        const secondTileElement = document.querySelector(`.tile[data-row="${secondTile.row}"][data-col="${secondTile.col}"]`);
        
        // 添加错误选中样式
        if (firstTileElement) firstTileElement.classList.add('wrong-selection');
        if (secondTileElement) secondTileElement.classList.add('wrong-selection');
    }

    /**
     * 更新分数显示
     */
    updateScoreDisplay() {
        this.scoreElement.textContent = `得分: ${this.score}`;
        this.movesElement.textContent = `步数: ${this.moves}`;
    }

    /**
     * 检查游戏是否完成
     */
    checkGameComplete() {
        // 检查是否所有对都已匹配
        if (this.matchedPairs >= this.totalPairs) {
            // 游戏胜利
            this.endGame(true);
        }
        
        // 检查是否所有的龙麦CP组都已被消除
        const dragonMouseGroup = this.eliminationStats['group1'];
        if (dragonMouseGroup && dragonMouseGroup.count >= dragonMouseGroup.total) {
            // 龙麦CP组全部消除，游戏胜利
            this.endGame(true);
        }
    }

    /**
     * 结束游戏
     */
    endGame(isWin) {
        // 设置游戏为非激活状态
        this.gameActive = false;
        
        // 停止计时器
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
            this.timerInterval = null;
        }
        
        // 如果是因为时间到结束游戏，进度条跑满
        if (!isWin) {
            this.updateProgressBar(100);
        }
        
        // 显示结果模态框
        if (isWin) {
            this.finalScoreElement.textContent = `最终得分: ${this.score}`;
            this.finalMovesElement.textContent = `总步数: ${this.moves}`;
            this.winModal.style.display = 'flex';
        }
    }
    
    /**
     * 显示彩蛋提示
     */
    showEasterEgg() {
        // 获取彩蛋模态框元素
        const easterEggModal = document.getElementById('easter-egg-modal');
        
        if (easterEggModal) {
            // 显示彩蛋模态框
            easterEggModal.style.display = 'flex';
            
            // 1秒后自动隐藏彩蛋模态框
            setTimeout(() => {
                easterEggModal.style.display = 'none';
            }, 1000);
        }
    }

    /**
     * 重新开始游戏
     */
    restartGame() {
        // 隐藏结果模态框
        this.winModal.style.display = 'none';
        
        // 初始化游戏
        this.initGame();
    }

    /**
     * 设置事件监听器
     */
    setupEventListeners() {
        // 重新开始按钮
        this.restartButton.addEventListener('click', () => this.restartGame());
        
        // 必出非洲之心按钮 - 跳转到开始页面
        this.playAgainButton.addEventListener('click', () => window.location.href = 'landing.html');
        
        // 窗口大小改变时重新调整游戏板
        window.addEventListener('resize', () => {
            if (this.gameActive) {
                this.renderGameBoard();
            }
        });
    }
}

// 页面加载完成后初始化游戏
window.addEventListener('load', () => {
    // 创建游戏实例
    new MatchingGame();
});