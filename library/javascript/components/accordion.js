var src = 'https://cmsredesign.channeli.in/'
var downArrow = src + 'library/assets/icons/dropdown.svg'
var upArrow = src + 'library/assets/icons/up-arrow.svg'
var downArrowDark = src + 'library/assets/icons/dropdown-dark.svg'
var upArrowDark = src + 'library/assets/icons/up-arrow-dark.svg'

var accordionPanelCounter = 0

function resolveArrowSrc(iconName, fallbackSrc) {
  if (typeof paths !== 'undefined' && paths !== null && paths[iconName]) {
    return src + paths[iconName]
  }
  return fallbackSrc
}

function syncAccordionArrow(arrow, isOpen) {
  var accessibility = document.body.classList.contains('dark') ? 'accessibility_' : ''
  var currentIcon = arrow.getAttribute('data-icon') || ''
  var isDarkIcon = currentIcon.includes('dark') || document.body.classList.contains('dark')

  if (isOpen) {
    var upIcon = isDarkIcon ? accessibility + 'up_arrow_dark' : accessibility + 'up_arrow'
    arrow.setAttribute('data-icon', upIcon)
    arrow.setAttribute('src', resolveArrowSrc(upIcon, isDarkIcon ? upArrowDark : upArrow))
  } else {
    var downIcon = isDarkIcon ? accessibility + 'dropdown_dark' : accessibility + 'dropdown'
    arrow.setAttribute('data-icon', downIcon)
    arrow.setAttribute('src', resolveArrowSrc(downIcon, isDarkIcon ? downArrowDark : downArrow))
  }
}

function buildAccordionTrigger(titleEl, panels, arrow, onToggle) {
  var trigger = document.createElement('button')
  trigger.type = 'button'
  trigger.className = 'accordion-trigger'
  trigger.setAttribute('aria-expanded', 'false')

  var panelIds = []
  for (var idx = 0; idx < panels.length; idx++) {
    if (!panels[idx].id) {
      accordionPanelCounter += 1
      panels[idx].id = 'chakra-accordion-panel-' + accordionPanelCounter
    }
    panelIds.push(panels[idx].id)
  }
  if (panelIds.length > 0) {
    trigger.setAttribute('aria-controls', panelIds.join(' '))
  }

  while (titleEl.firstChild) {
    trigger.appendChild(titleEl.firstChild)
  }
  arrow.setAttribute('alt', '')
  arrow.setAttribute('aria-hidden', 'true')
  trigger.appendChild(arrow)
  titleEl.appendChild(trigger)

  trigger.addEventListener('click', function (e) {
    e.stopPropagation()
    e.preventDefault()
    var nextOpen = trigger.getAttribute('aria-expanded') !== 'true'
    trigger.setAttribute('aria-expanded', String(nextOpen))
    onToggle(nextOpen)
  })

  return trigger
}

var accordions = document.querySelectorAll('.ui.accordion')
for (var i = 0; accordions !== null && i < accordions.length; i++) {
  var items = accordions[i].getElementsByClassName('item')
  for (var k = 0; items !== null && k < items.length; k++) {
    var item = items[k]
    var divider = document.createElement('div')
    divider.className = 'divider'
    item.parentNode.insertBefore(divider, item.nextSibling)

    var titles = item.getElementsByClassName('ui sub-heading')
    if (titles !== null && titles.length > 0) {
      var title = titles[0]
      var arrow = document.createElement('img')
      arrow.setAttribute('data-icon', 'dropdown')
      arrow.className = 'ui icon'

      var panels = []
      for (var j = 1; j < item.childElementCount; ++j) {
        var panel = item.children[j]
        panel.style.display = 'none'
        panels.push(panel)
      }

      ;(function (itemPanels, itemArrow) {
        buildAccordionTrigger(title, itemPanels, itemArrow, function (isOpen) {
          for (var p = 0; p < itemPanels.length; p++) {
            itemPanels[p].style.display = isOpen ? 'block' : 'none'
          }
          syncAccordionArrow(itemArrow, isOpen)
        })
      })(panels, arrow)
    }
  }
}

var imageAccordions = document.querySelectorAll('.ui.image-accordion')
for (var i = 0; imageAccordions !== null && i < imageAccordions.length; i++) {
  var imageItems = imageAccordions[i].getElementsByClassName('item')
  for (var j = 0; imageItems !== null && j < imageItems.length; j++) {
    var contents = imageItems[j].getElementsByClassName('content')
    if (contents !== null && contents.length > 0) {
      var content = contents[0]
      var imageTitles = content.getElementsByClassName('ui sub-heading')
      if (imageTitles !== null && imageTitles.length > 0) {
        var imageTitle = imageTitles[0]
        var imageArrow = document.createElement('img')
        imageArrow.setAttribute('src', downArrow)
        imageArrow.className = 'arrow'

        var imageDivider = document.createElement('div')
        imageDivider.className = 'divider'
        imageTitle.parentNode.insertBefore(imageDivider, imageTitle.nextSibling)

        var imagePanels = []
        for (var k = 2; k < content.childElementCount; ++k) {
          var imagePanel = content.children[k]
          imagePanel.style.display = 'none'
          imagePanels.push(imagePanel)
        }

        ;(function (divEl, panelsList, arrowEl) {
          buildAccordionTrigger(imageTitle, panelsList, arrowEl, function (isOpen) {
            divEl.style.display = isOpen ? 'block' : 'none'
            for (var p = 0; p < panelsList.length; p++) {
              panelsList[p].style.display = isOpen ? 'block' : 'none'
            }
            arrowEl.setAttribute('src', isOpen ? upArrow : downArrow)
          })
        })(imageDivider, imagePanels, imageArrow)
      }
    }
  }
}
